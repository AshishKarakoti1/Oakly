import { relatedProducts } from "../services/related.service.js";
import { findVariant, resolveItems } from "../services/variant.service.js";

export async function getRelated(req, res) {
  const data = await relatedProducts(res.locals.validated.params.slug);
  res.json({ success: true, data });
}

export async function getVariant(req, res) {
  res.set("Cache-Control", "no-store");
  const data = await findVariant(res.locals.validated.params.variantId);
  res.json({ success: true, data });
}

export async function resolveVariants(req, res) {
  res.set("Cache-Control", "no-store");
  const data = await resolveItems(res.locals.validated.body.items);
  res.json({ success: true, data });
}
