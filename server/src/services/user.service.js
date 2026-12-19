import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import { accountOperation, publicUser } from "../utils/account.js";

export async function updateCustomer(userId, { firstName, lastName }) {
  const changes = {};
  if (firstName !== undefined) changes.firstName = firstName;
  if (lastName !== undefined) changes.lastName = lastName;

  const user = await accountOperation(() => User.findByIdAndUpdate(
    userId,
    { $set: changes },
    { returnDocument: "after", runValidators: true, projection: "firstName lastName email role" }
  ));
  if (!user) throw new AppError(401, "UNAUTHENTICATED", "Please sign in.");
  return publicUser(user);
}
