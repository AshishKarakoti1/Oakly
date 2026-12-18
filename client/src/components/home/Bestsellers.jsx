import Section from "../layout/Section";
import Grid from "../layout/Grid";
import SectionHeader from "../common/SectionHeader";
import ProductCard from "../product/ProductCard";

import { products } from "../../data/products";

const bestsellerProducts = products
  .filter((product) => product.isBestseller)
  .slice(0, 4);

const Bestsellers = () => {
  return (
    <Section aria-labelledby="bestsellers-title">
      <SectionHeader
        id="bestsellers-title"
        title="Bestsellers"
        link="/shop?sort=bestsellers"
      />

      <Grid className="gap-y-8 md:gap-y-10">
        {bestsellerProducts.map((product) => (
          <div
            key={product.id}
            className="col-span-2 min-w-0 md:col-span-4 lg:col-span-3"
          >
            <ProductCard product={product} />
          </div>
        ))}
      </Grid>
    </Section>
  );
};

export default Bestsellers;