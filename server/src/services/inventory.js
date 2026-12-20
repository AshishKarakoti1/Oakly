import Product from "../models/Product.js";
import AppError from "../utils/AppError.js";
import { accountOperation } from "../utils/account.js";

export const threshold = 5;
const limit = 12;

function ready() {
  if (Product.db.readyState !== 1) throw new AppError(503, "DATABASE_UNAVAILABLE", "Database unavailable.");
}

export async function inventory({ q, status, page }) {
  ready();
  const filter = {};
  if (status === "out") filter["variants.stock"] = 0;
  if (status === "low") filter["variants.stock"] = { $gt: 0, $lte: threshold };
  if (status === "available") filter["variants.stock"] = { $gt: threshold };
  if (q) {
    const search = { $regex: RegExp.escape(q), $options: "i" };
    filter.$or = ["name","id","slug","variants.id","variants.name","variants.size"]
      .map(field => ({ [field]: search }));
  }
  const [result] = await accountOperation(() => Product.aggregate([
    { $match: { isActive: true } },
    { $unwind: "$variants" },
    { $match: filter },
    { $sort: { "variants.stock": 1, "variants.id": 1 } },
    { $facet: {
      count: [{ $count: "total" }],
      items: [
        { $skip: (page - 1) * limit }, { $limit: limit },
        { $project: { _id: 0, name: 1, id: "$variants.id", variant: "$variants.name",
          size: "$variants.size", stock: "$variants.stock", color: "$variants.color" } },
      ],
    } },
  ]));
  const total = result.count[0]?.total ?? 0;
  return { items: result.items, threshold, page, limit, total, totalPages: Math.ceil(total / limit) };
}

export async function adjust(variantId, { expectedStock, delta }) {
  ready();
  // The ID and quantity must match the same array element at write time.
  const result = await accountOperation(() => Product.updateOne({
    isActive: true, variants: { $elemMatch: { id: variantId, stock: expectedStock } },
  }, { $inc: { "variants.$.stock": delta } }));
  if (result.modifiedCount !== 1) {
    throw new AppError(409, "STOCK_CHANGED", "Stock or visibility changed. Review the latest quantity.");
  }
  return { id: variantId, stock: expectedStock + delta };
}
