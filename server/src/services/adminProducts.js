import { productPhoto } from "./cardPhotos.js";
import { randomUUID } from "node:crypto";
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import AppError from "../utils/AppError.js";
import { accountOperation } from "../utils/account.js";
import { uploadImage, deleteImage } from "./image.service.js";

const invalid = message => new AppError(400, "VALIDATION_ERROR", message);
const conflict = () => new AppError(409, "STALE_PRODUCT", "Reload this product before saving.");
export async function run(operation) {
  if (Product.db.readyState !== 1) throw new AppError(503, "DATABASE_UNAVAILABLE", "Database unavailable.");
  try {
    return await accountOperation(operation);
  } catch (error) {
    if (error.code === 11000) throw new AppError(409, "DUPLICATE_PRODUCT", "Slug or variant ID already exists.");
    if (error.name === "ValidationError") throw invalid("Check required fields and duplicate entries.");
    throw error;
  }
}

function present(doc) {
  const data = doc.toObject();
  data.image = productPhoto(data);
  delete data.gallery;
  data.version = data.__v ?? 0;
  delete data.__v;
  delete data._id;
  return data;
}

async function checkCategory({ category, subcategory }) {
  if (!await Category.exists({ slug: category, "subcategories.slug": subcategory })) {
    throw invalid("Select a subcategory belonging to this category.");
  }
}

export async function browse({ q, category, status, page, limit }) {
  const filter = {};
  if (category) filter.category = category;
  if (status !== "all") filter.isActive = status === "active";
  if (q) {
    const search = { $regex: RegExp.escape(q), $options: "i" };
    filter.$or = ["name", "id", "slug", "variants.id"].map(field => ({ [field]: search }));
  }
  const [result] = await Product.aggregate([
    { $match: filter }, { $sort: { createdAt: -1, _id: -1 } },
    { $facet: {
      count: [{ $count: "total" }],
      items: [
        { $skip: (page - 1) * limit }, { $limit: limit },
        { $project: { _id: 0, id: 1, name: 1, slug: 1, category: 1, subcategory: 1,
          isActive: 1, version: { $ifNull: ["$__v", 0] }, updatedAt: 1,
          variantCount: { $size: "$variants" }, stock: { $sum: "$variants.stock" },
          minPrice: { $min: "$variants.price" }, maxPrice: { $max: "$variants.price" } } },
      ],
    } },
  ]);
  const total = result.count[0]?.total ?? 0;
  return { items: result.items, page, limit, total, totalPages: Math.ceil(total / limit) };
}

async function find(id, session = null) {
  const product = await Product.findOne({ id }).session(session);
  if (!product) throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found.");
  return product;
}

export async function detail(id) {
  return present(await find(id));
}

export async function create(body) {
  await checkCategory(body);
  return present(await Product.create({ ...body, id: "prd-" + randomUUID(), image: null, isActive: true }));
}

// A concurrent checkout causes a transaction retry with fresh stock.
// The form version guards separate admin saves across requests.
export async function update(id, { version, variants, addVariants = [], ...changes }) {
  return Product.db.transaction(async session => {
    const doc = await find(id, session);
    if ((doc.__v ?? 0) !== version) throw conflict();
    doc.set(changes);
    if (changes.category || changes.subcategory) await checkCategory(doc);
    if (variants) {
      const byId = new Map(variants.map(v => [v.id, v]));
      if (byId.size !== variants.length || variants.length !== doc.variants.length ||
          doc.variants.some(v => !byId.has(v.id))) throw invalid("Keep all existing variant IDs.");
      doc.variants = doc.variants.map(v => {
        const { stock, image, gallery } = v.toObject();
        return { ...byId.get(v.id), stock, image, gallery };
      });
    }
    doc.variants.push(...addVariants);
    if (doc.variants.length > 50) throw invalid("Maximum 50 variants.");
    doc.increment();
    await doc.save({ session });
    return present(doc);
  });
}

export async function savePhoto(id, file, { version }) {
  const product = await detail(id);
  if (product.version !== version) throw conflict();
  const uploaded = await uploadImage(file);
  try {
    return await update(id, {
      version, image: { ...uploaded, alt: product.name },
    });
  } catch (error) {
    // Only undo this new upload on a definite failure. Never destroy older assets.
    if (["STALE_PRODUCT", "PRODUCT_NOT_FOUND"].includes(error.code) ||
        error.name === "ValidationError") {
      try { await deleteImage(uploaded.publicId); }
      catch { console.warn("Review failed upload", uploaded.publicId); }
    } else console.warn("Verify save before cleanup", uploaded.publicId);
    throw error;
  }
}

export async function removeImage(id, version) {
  return update(id, { version, image: null });
}
