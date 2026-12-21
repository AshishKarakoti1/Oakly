import Section from "../layout/Section";
import Grid from "../layout/Grid";
import SectionHeader from "../common/SectionHeader";
import ProductCard from "../product/ProductCard";

import RequestStatus from "../catalogue/RequestStatus";
import { useListing } from "../../hooks/useCatalogue";

const Bestsellers = () => {
  const state = useListing({ filters: { sort: "bestsellers" }, limit: 4 });
  const bestsellerProducts = state.data?.data.filter((p) => p.isBestseller) ?? [];
  if (state.data && !state.loading && !state.error && !bestsellerProducts.length) return null;

  return (
    <Section aria-labelledby="bestsellers-title">
      <SectionHeader
        id="bestsellers-title"
        title="Bestsellers"
        link="/shop?sort=bestsellers"
      />

      {!bestsellerProducts.length && (
        <RequestStatus state={state} label="bestsellers" empty="No bestsellers available." />
      )}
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