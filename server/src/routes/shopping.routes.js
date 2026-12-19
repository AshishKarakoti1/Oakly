import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireJsonWrite } from "../middleware/requireJsonWrite.js";
import { validate } from "../middleware/validate.js";
import { mergeSchema, cartSchema, selectionSchema } from "../validators/shopping.validator.js";
import { mergeShopping, getShopping, changeItem } from "../controllers/accountShopping.controller.js";

const router = Router();
router.use(requireAuth);
router.get("/", getShopping);
router.post("/merge", requireJsonWrite, validate(mergeSchema), mergeShopping);

for (const list of ["cart", "wishlist"]) {
  const path = "/" + list + "/items/:variantId";
  const schema = list === "cart" ? cartSchema : selectionSchema;
  router.put(path, requireJsonWrite, validate(schema), changeItem(list));
  router.delete(path, requireJsonWrite, validate(selectionSchema), changeItem(list));
}

export default router;
