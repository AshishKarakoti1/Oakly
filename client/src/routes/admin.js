export const sections = [
  { path: "", title: "Dashboard" },
  { path: "products", title: "Products", description: "Manage product details, variants and storefront visibility." },
  { path: "inventory", title: "Inventory", description: "Review stock levels and adjust quantities by variant." },
  { path: "orders", title: "Orders", description: "Review purchases and update fulfilment status." },
];

export function canOpenAdmin(user) {
  return user?.role === "admin";
}
