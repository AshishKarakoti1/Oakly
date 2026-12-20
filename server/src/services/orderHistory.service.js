import { Types } from "mongoose";
import Order from "../models/Order.js";
import { accountOperation } from "../utils/account.js";
import AppError from "../utils/AppError.js";

function readOrders(operation) {
  if (Order.db.readyState !== 1) {
    throw new AppError(503, "DATABASE_UNAVAILABLE", "Database unavailable.");
  }
  return accountOperation(operation);
}

export async function listOrders(userId, { page, limit }) {
  // Aggregation does not cast the session's string ID to a MongoDB ObjectId.
  const [result] = await readOrders(() => Order.aggregate([
    { $match: { userId: new Types.ObjectId(userId) } },
    { $sort: { createdAt: -1, _id: -1 } },
    { $facet: {
      count: [{ $count: "total" }],
      orders: [
        { $skip: (page - 1) * limit },
        { $limit: limit },
        { $project: {
          _id: 0, orderId: { $toString: "$_id" }, createdAt: 1, status: 1,
          paymentStatus: 1, paymentMethod: 1, currency: 1, total: 1,
          itemCount: { $sum: "$items.quantity" },
          firstItem: { $arrayElemAt: ["$items", 0] },
        } },
      ],
    } },
  ]));
  const total = result.count[0]?.total ?? 0;
  const totalPages = Math.ceil(total / limit);
  return {
    data: result.orders,
    meta: { page, limit, total, totalPages, hasNextPage: page < totalPages },
  };
}

export async function getOrder(userId, orderId) {
  // Scope the lookup itself so a different customer's order looks exactly like a missing one.
  const order = await readOrders(() => Order.findOne({ _id: orderId, userId })
    .select("createdAt status email address items subtotal shipping total currency paymentMethod paymentStatus")
    .lean());
  if (!order) throw new AppError(404, "ORDER_NOT_FOUND", "Order not found.");
  const { _id, ...snapshot } = order;
  return { orderId: String(_id), ...snapshot };
}
