import { updateCustomer } from "../services/user.service.js";

export async function updateProfile(req, res) {
  const user = await updateCustomer(res.locals.user.id, res.locals.validated.body);
  res.json({ success: true, data: { user } });
}
