import WishlistButton from "../wishlist/WishlistButton";
import { getFinishOptions, getPriceRange } from "../../services/products.js";
import { useState } from "react";
import { Link } from "react-router-dom";

import StoreImage from "../common/StoreImage";
import ColorSwatches from "./ColorSwatches";

import { formatPrice } from "../../utils/formatPrice";

const ProductCard = ({ product, initialVariantId }) => {
  const variants = getFinishOptions(product, initialVariantId);
  const { startingPrice, hasPriceRange } = product.startingPrice == null
    ? getPriceRange(product)
    : product;

  const defaultVariant =
    variants.find((variant) => variant.id === initialVariantId) ??
    variants.find((variant) => variant.stock > 0) ??
    variants[0];

  const [selectedVariantId, setSelectedVariantId] = useState(
    defaultVariant?.id
  );

  const selectedVariant =
    variants.find((variant) => variant.id === selectedVariantId) ??
    defaultVariant;

  const isSoldOut = variants.every(
    (variant) => variant.stock === 0
  );

  if (!selectedVariant) {
    return null;
  }

  const isFinishSoldOut = selectedVariant.stock === 0;

  const productPath = `/products/${product.slug}?variant=${encodeURIComponent(
    selectedVariant.id
  )}`;

  return (
    <article className="relative min-w-0">
      <Link
        to={productPath}
        className="group block"
      >
        {/* Product Image */}

        <div className="relative overflow-hidden bg-limestone">
          <StoreImage
            src={selectedVariant.image}
            alt={`${product.name} in ${selectedVariant.name}`}
            label={product.name}
            variant="light"
            className="aspect-4/5 w-full transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />

          {/* Product Availability */}

          {isSoldOut && (
            <span className="type-utility absolute top-3 left-3 max-w-[calc(100%_-_4rem)] bg-ivory px-2 py-1 text-ink md:top-4 md:left-4">
              Sold Out
            </span>
          )}
        </div>

        {/* Product Information */}

        <div className="mt-3 md:mt-4">
          <div className="flex flex-col gap-1 lg:flex-row lg:items-start lg:justify-between lg:gap-3">
            <h3 className="type-product">
              {product.name}
            </h3>

            <p className="shrink-0 text-sm md:text-base">
              {hasPriceRange && "From "}{formatPrice(startingPrice)}
            </p>
          </div>

          {/* Selected Finish */}

          <p
            aria-live="polite"
            className="mt-1 text-sm text-graphite"
          >
            {selectedVariant.name}

            {isFinishSoldOut && !isSoldOut && (
              <span> — Sold out</span>
            )}
          </p>
        </div>
      </Link>

      <WishlistButton
        card
        productId={product.id}
        productName={product.name}
        variant={selectedVariant}
      />

      {/* Colour Selection */}

      <div className="-ml-1 mt-2">
        <ColorSwatches
          variants={variants}
          productName={product.name}
          selectedVariantId={selectedVariant.id}
          onSelect={setSelectedVariantId}
        />
      </div>
    </article>
  );
};

export default ProductCard;