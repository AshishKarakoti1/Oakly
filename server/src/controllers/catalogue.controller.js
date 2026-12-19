import { listProducts } from "../services/listing.service.js";
import { listCategories } from "../services/category.service.js";
import { findProductBySlug } from "../services/product.service.js";

export async function getCategories(req, res) {
  const data = await listCategories();
  res.json({ success: true, data });
}

export async function getProduct(req, res) {
  const { slug } = res.locals.validated.params;
  const data = await findProductBySlug(slug);
  res.json({ success: true, data });
}

export async function getProducts(req, res) {
  const { data, meta } = await listProducts(res.locals.validated.query);
  res.json({ success: true, data, meta });
}
