import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { productBySlug, productListing } from "../validators/product.validator.js";
import { getCategories, getProduct, getProducts } from "../controllers/catalogue.controller.js";

import { getRelated, getVariant, resolveVariants } from "../controllers/shopping.controller.js";
import { variantLookup, batchLookup } from "../validators/variant.validator.js";

const router = Router();

router.get("/categories", getCategories);
router.get("/products", validate(productListing), getProducts);
router.get("/products/:slug", validate(productBySlug), getProduct);

router.get("/products/:slug/related", validate(productBySlug), getRelated);
router.get("/variants/:variantId", validate(variantLookup), getVariant);
router.post("/variants/resolve", validate(batchLookup), resolveVariants);

export default router;
