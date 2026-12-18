import { products } from "../data/products.js";

export function getVariantPrice(product, variant) {
  return variant.price ?? product.price;
}

export function getPriceRange(product, variants = product.variants) {
  const prices = variants.map((variant) => getVariantPrice(product, variant));
  return {
    startingPrice: Math.min(...prices),
    hasPriceRange: new Set(prices).size > 1,
  };
}

export function describeVariant(variant) {
  const seats = variant.capacity && variant.capacity + " seater";
  return [variant.name, variant.size, variant.upholstery, seats]
    .filter(Boolean).join(" · ");
}

export function resolveVariant(product, id) {
  return (
    product.variants.find((variant) => variant.id === id) ??
    product.variants.find((variant) => variant.stock > 0) ??
    product.variants[0]
  );
}

// Keep the full finish palette. Prefer matching configurations for each swatch.
// A price range or size search can narrow a finish to just one configuration.
export function getFinishOptions(product, initialId = product.initialVariantId) {
  const groups = new Map();
  for (const variant of product.variants) {
    if (!groups.has(variant.name)) groups.set(variant.name, []);
    groups.get(variant.name).push(variant);
  }

  return Array.from(groups.values(), (group) => {
    const matches = group.filter((v) => product.matchingVariantIds?.includes(v.id));
    const options = matches.length ? matches : group;
    return resolveVariant({ variants: options }, initialId);
  });
}

// Keep the detailed copy out of the catalogue's initial bundle.
export async function getProductBySlug(slug) {
  const product = products.find((item) => item.slug === slug);
  if (!product) return null;

  const { productDetails } = await import("../data/productDetails.js");
  return { ...product, ...productDetails[product.id] };
}

export function getConfiguration(product, variant) {
  const gallery = product.gallery.map((view) => {
    const override = variant.gallery?.find((item) => item.id === view.id);
    const fallback = view.id === "front" ? variant.image : null;
    return { ...view, src: override?.src ?? fallback ?? view.src };
  });

  return {
    variant,
    price: getVariantPrice(product, variant),
    dimensions: variant.dimensions ?? product.dimensions,
    gallery,
  };
}
