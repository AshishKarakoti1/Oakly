import Section from "../layout/Section";
import Grid from "../layout/Grid";
import SectionHeader from "../common/SectionHeader";
import ProductCard from "./ProductCard";
import RequestStatus from "../catalogue/RequestStatus";

export default function RelatedProducts({ product, state }) {
  const recommendations = state.data ?? [];
  if (!state.loading && !state.error && !recommendations.length) return null;

  return (
    <Section contained={false} aria-labelledby="related-products-title">
      <SectionHeader
        id="related-products-title"
        title="You may also like"
        link={"/shop/" + product.category}
      />

      <RequestStatus state={state} label="related products" />
      <Grid className="gap-y-8 md:gap-y-10">
        {recommendations.map((item) => (
          <div
            key={item.id}
            className="col-span-2 min-w-0 md:col-span-4 lg:col-span-3"
          >
            <ProductCard product={item} />
          </div>
        ))}
      </Grid>
    </Section>
  );
}
