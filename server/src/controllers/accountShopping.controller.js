import { mergeGuest } from "../services/merge.service.js";
import { readShopping, editSelection } from "../services/shopping.service.js";

export async function getShopping(req, res) {
  const data = await readShopping(res.locals.user.id);
  res.json({ success: true, data });
}

export function changeItem(list) {
  return async (req, res) => {
    const { body, params } = res.locals.validated;
    const data = await editSelection(res.locals.user.id, list, req.method === "DELETE",
      { ...body, variantId: params.variantId });
    res.json({ success: true, data });
  };
}

export async function mergeShopping(req, res) {
  const data = await mergeGuest(res.locals.user.id, res.locals.validated.body);
  res.json({ success: true, data });
}
