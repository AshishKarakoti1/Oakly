import AppError from "./AppError.js";

export function publicUser(user) {
  return {
    id: user._id.toString(),
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
  };
}

export async function accountOperation(operation) {
  try {
    return await operation();
  } catch (error) {
    if (/^Mongo(Network|ServerSelection|TopologyClosed|NotConnected)/.test(error.name) ||
        error.name === "MongooseServerSelectionError" ||
        (error.name === "MongooseError" && error.message.includes("buffering timed out"))) {
      throw new AppError(503, "DATABASE_UNAVAILABLE", "Database unavailable. Please retry.");
    }
    throw error;
  }
}
