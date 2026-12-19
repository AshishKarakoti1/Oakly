import Category from "../models/Category.js";
import AppError from "../utils/AppError.js";

export async function listCategories() {
  if (Category.db.readyState !== 1) {
    throw new AppError(503, "DATABASE_UNAVAILABLE", "Database unavailable.");
  }
  return Category.find({})
    .sort({ displayOrder: 1, slug: 1 })
    .select("slug name title description subcategories -_id")
    .lean();
}
