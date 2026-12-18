import Grid from "../layout/Grid";
import ProductCard from "../product/ProductCard";

const ProductGrid = ({ products }) => {
  return (
    <section aria-label="Products">
      <Grid
        role="list"
        className="gap-y-10 md:gap-y-12 lg:gap-y-16"
      >
        {products.map((product) => (
          <div
            key={product.initialVariantId}
            role="listitem"
            className="col-span-2 min-w-0 md:col-span-4 xl:col-span-3"
          >
            <ProductCard
              product={product}
              initialVariantId={product.initialVariantId}
            />
          </div>
        ))}
      </Grid>
    </section>
  );
};

export default ProductGrid;
