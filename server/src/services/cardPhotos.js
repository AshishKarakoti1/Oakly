// Apply a shared photo only to API responses. Keep the database variants unchanged.
export function withCardPhotos({ gallery, ...product }) {
  const cover = gallery?.find(view => view.src)?.src ?? null;
  const variants = product.variants.map(variant => ({
    ...variant,
    image: variant.gallery?.find(view => view.id === "front")?.src ?? variant.image ?? cover,
  }));
  return { ...product, variants };
}
