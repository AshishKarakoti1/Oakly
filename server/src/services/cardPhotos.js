// Old records remain readable until their first photo edit.
export function productPhoto(product) {
  if (product.image !== undefined) return product.image;
  const old = product.gallery?.find(view => view.src);
  const url = old?.src || product.variants.flatMap(v =>
    [v.image, ...(v.gallery ?? []).map(view => view.src)]
  ).find(Boolean);
  return url ? { url, alt: product.name } : null;
}

export function withCardPhotos(product) {
  const photo = productPhoto(product);
  const card = { ...product, image: photo ? { url: photo.url, alt: photo.alt } : null };
  delete card.gallery;
  card.variants = product.variants.map(variant => {
    const item = { ...variant, image: photo?.url ?? null };
    delete item.gallery;
    return item;
  });
  return card;
}
