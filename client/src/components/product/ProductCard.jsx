import { useState } from "react";
import { Link } from "react-router-dom";

import StoreImage from "../common/StoreImage";
import ColorSwatches from "./ColorSwatches";

import { formatPrice } from "../../utils/formatPrice";

const ProductCard = ({ product }) => {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const selectedVariant = product.variants[selectedIndex];

  const productPath = `/products/${product.slug}`;

  return (
    <article className="min-w-0">
      <Link
        to={productPath}
        className="group block"
      >
        {/* Product Image */}

        <div className="overflow-hidden bg-limestone">
          <StoreImage
            src={selectedVariant.image}
            alt={`${product.name} in ${selectedVariant.name}`}
            label={product.name}
            variant="light"
            className="aspect-4/5 w-full transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        </div>

        {/* Product Information */}

        <div className="mt-3 md:mt-4">
          <div className="flex flex-col gap-1 lg:flex-row lg:items-start lg:justify-between lg:gap-3">
            <h3 className="type-product">
              {product.name}
            </h3>

            <p className="shrink-0 text-sm md:text-base">
              {formatPrice(product.price)}
            </p>
          </div>

          {/* Selected Finish */}

          <p className="mt-1 text-sm text-graphite">
            {selectedVariant.name}
          </p>
        </div>
      </Link>

      {/* Colour Selection */}

      <div className="-ml-1 mt-2">
        <ColorSwatches
          variants={product.variants}
          selectedIndex={selectedIndex}
          onSelect={setSelectedIndex}
        />
      </div>
    </article>
  );
};

export default ProductCard;