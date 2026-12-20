import { randomUUID } from "node:crypto";
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import AppError from "../utils/AppError.js";
import { accountOperation } from "../utils/account.js";
import { uploadImage, deleteImage } from "./image.service.js";

const invalid = message => new AppError(400, "VALIDATION_ERROR", message);
const conflict = () => new AppError(409, "STALE_PRODUCT", "Reload this product before saving.");
const views = ["Front", "Angle", "Side", "Detail", "Lifestyle"];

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
  const gallery = views.map(label => ({ id: label.toLowerCase(), label, src: null }));
  return present(await Product.create({ ...body, id: "prd-" + randomUUID(), gallery, isActive: true }));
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

export async function addImages(id, files) {
  const product = await detail(id);

  // Find available image slots
  const empty = product.gallery.filter(
    (view) => !view.src && !view.publicId
  );

  if (files.length > empty.length) {
    throw invalid(
      "Only " + empty.length + " photo slots available."
    );
  }

  const uploaded = [];

  try {
    // Upload images one at a time
    for (const file of files) {
      const photo = await uploadImage(file);

      const slot = empty[uploaded.length];

      uploaded.push(photo.publicId);

      slot.src = photo.url;
      slot.publicId = photo.publicId;
    }

    // Save updated gallery to MongoDB
    return await update(id, {
      version: product.version,
      gallery: product.gallery,
    });

  } catch (error) {
    // Clean up images when the operation definitely failed
    if (
      uploaded.length < files.length ||
      error.code === "STALE_PRODUCT" ||
      error.code === "PRODUCT_NOT_FOUND" ||
      error.name === "ValidationError"
    ) {
      const results = await Promise.allSettled(
        uploaded.map(deleteImage)
      );

      if (results.some((result) => result.status === "rejected")) {
        console.warn("Check Cloudinary for unused images:", uploaded);
      }
    } else {
      console.warn("Check product gallery before cleanup:", uploaded);
    }

    throw error;
  }
}
export async function removeImage(id, viewId, version) {
  const product = await detail(id);

  if (product.version !== version) {
    throw conflict();
  }

  // Find the selected image
  const slot = product.gallery.find(
    (view) => view.id === viewId
  );

  if (!slot?.publicId) {
    throw new AppError(
      404,
      "IMAGE_NOT_FOUND",
      "No uploaded photo in this slot."
    );
  }

  // Remember the Cloudinary ID
  const publicId = slot.publicId;

  // Restore the placeholder
  slot.src = null;
  delete slot.publicId;

  // Update MongoDB
  const saved = await update(id, {
    version,
    gallery: product.gallery,
  });

  // Remove the image from Cloudinary
  try {
    await deleteImage(publicId);
  } catch {
    console.warn("Cloudinary cleanup pending:", publicId);

    return {
      ...saved,
      cleanupPending: true,
    };
  }

  return saved;
}