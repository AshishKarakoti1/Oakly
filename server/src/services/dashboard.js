import Product from "../models/Product.js";
import Order from "../models/Order.js";
import AppError from "../utils/AppError.js";
import { accountOperation } from "../utils/account.js";

import { threshold } from "./inventory.js";

export async function dashboard() {
  if (Order.db.readyState !== 1) throw new AppError(503, "DATABASE_UNAVAILABLE", "Database unavailable.");
  const [[orders], [inventory]] = await accountOperation(() => Promise.all([
    Order.aggregate([
      { $facet: {
        totals: [{ $group: {
          _id: null, count: { $sum: 1 },
          pending: { $sum: { $cond: [{ $in: ["$status", ["placed", "processing"]] }, 1, 0] } },
          paid: { $sum: { $cond: [{ $and: [
            { $eq: ["$paymentStatus", "paid"] }, { $ne: ["$status", "cancelled"] },
          ] }, "$total", 0] } },
        } }],
        recent: [
          { $sort: { createdAt: -1, _id: -1 } }, { $limit: 5 },
          { $project: { createdAt: 1, status: 1, total: 1 } },
        ],
      } },
    ]),
    Product.aggregate([
      { $match: { isActive: true } },
      { $facet: {
        products: [{ $count: "count" }],
        stock: [
          { $unwind: "$variants" },
          { $match: { "variants.stock": { $lte: threshold } } },
          { $group: { _id: "$variants.stock", count: { $sum: 1 } } },
        ],
        alerts: [
          { $unwind: "$variants" },
          { $match: { "variants.stock": { $lte: threshold } } },
          { $sort: { "variants.stock": 1, "variants.id": 1 } }, { $limit: 5 },
          { $project: { _id: 0, name: 1, id: "$variants.id", variant: "$variants.name",
            size: "$variants.size", stock: "$variants.stock" } },
        ],
      } },
    ]),
  ]));
  const totals = orders.totals[0];
  return {
    threshold, products: inventory.products[0]?.count ?? 0,
    low: inventory.stock.reduce((sum, row) => row._id > 0 ? sum + row.count : sum, 0),
    out: inventory.stock.find(row => row._id === 0)?.count ?? 0,
    orders: totals?.count ?? 0, pending: totals?.pending ?? 0, paid: totals?.paid ?? 0,
    recent: orders.recent, alerts: inventory.alerts,
  };
}

