import Order from "../models/Order.js";
import Product from "../models/Product.js";
import AppError from "../utils/AppError.js";
import { accountOperation } from "../utils/account.js";

const transitions = {
  placed: ["processing","cancelled"],
  processing: ["shipped","cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

export function nextPayment(order, status) {
  if (!transitions[order.status]?.includes(status)) {
    throw new AppError(409,"INVALID_TRANSITION","This order cannot move to that status.");
  }
  const cod = order.paymentMethod === "cod";
  if (order.paymentStatus !== (cod ? "pending" : "paid")) {
    throw new AppError(409,"PAYMENT_CONFLICT","Review the payment status before changing this order.");
  }
  if (status === "cancelled") return cod ? "voided" : "refunded";
  return status === "delivered" ? "paid" : order.paymentStatus;
}

function run(operation) {
  if (Order.db.readyState !== 1) throw new AppError(503,"DATABASE_UNAVAILABLE","Database unavailable.");
  return accountOperation(operation);
}

export function listAdminOrders({ page, limit, q, ...filter }) {
  return run(async () => {
    if (q) {
      const search = { $regex: RegExp.escape(q), $options: "i" };
      filter.$or = [{ email: search }, { "address.fullName": search }];
      if (/^#?[a-f0-9]{1,24}$/i.test(q)) {
        filter.$or.push({ $expr: { $regexMatch: {
          input: { $toString: "$_id" }, regex: q.replace(/^#/,"").toLowerCase() + "$",
        } } });
      }
    }
    const [result] = await Order.aggregate([
      { $match: filter }, { $sort: { createdAt: -1, _id: -1 } },
      { $facet: {
        count: [{ $count:"total" }],
        items: [
          { $skip:(page-1)*limit }, { $limit:limit },
          { $project: { _id:0, orderId:{ $toString:"$_id" }, createdAt:1,
            customer:"$address.fullName", itemCount:{ $sum:"$items.quantity" },
            currency:1, total:1, status:1, paymentStatus:1, paymentMethod:1 } },
        ],
      } },
    ]);
    const total = result.count[0]?.total ?? 0;
    return { items:result.items, page, limit, total, totalPages:Math.ceil(total/limit) };
  });
}

async function read(orderId, session = null) {
  const order = await Order.findById(orderId).session(session)
    .select("createdAt updatedAt status paymentMethod paymentStatus email address items subtotal shipping total currency")
    .lean();
  if (!order) throw new AppError(404,"ORDER_NOT_FOUND","Order not found.");
  const { _id, ...snapshot } = order;
  return { orderId:String(_id), ...snapshot };
}

export function adminOrder(orderId) {
  return run(() => read(orderId));
}

const stale = () => new AppError(409,"ORDER_CHANGED","Order status changed. Reload the order.");

export function updateStatus(orderId, { expectedStatus, status }) {
  return run(() => Order.db.transaction(async session => {
    const order = await read(orderId, session);
    if (order.status !== expectedStatus) throw stale();
    const paymentStatus = nextPayment(order, status);
    const result = await Order.updateOne({ _id:orderId, status:expectedStatus },
      { $set:{ status, paymentStatus } }, { session, runValidators:true });
    if (result.modifiedCount !== 1) throw stale();

    if (status === "cancelled") {
      // Use the original purchase quantities, even when a product is now archived.
      for (const { productId, variantId, quantity } of order.items) {
        const stock = await Product.updateOne({
          id:productId, variants:{ $elemMatch:{ id:variantId,
            stock:{ $gte:0, $lte:Number.MAX_SAFE_INTEGER - quantity } } },
        }, { $inc:{ "variants.$.stock":quantity } }, { session });
        if (stock.modifiedCount !== 1) {
          throw new AppError(409,"RESTOCK_FAILED","Could not restore all variants. Cancellation rolled back.");
        }
      }
    }
    return read(orderId, session);
  }, { readPreference:"primary", readConcern:{level:"snapshot"}, writeConcern:{w:"majority"} }));
}
