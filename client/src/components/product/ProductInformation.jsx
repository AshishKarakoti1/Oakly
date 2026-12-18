import { PiMinus, PiPlus } from "react-icons/pi";
import Section from "../layout/Section";
import { storePolicies } from "../../data/storePolicies";
import { describeVariant } from "../../services/products";

function InformationRow({ title, children }) {
  return (
    <details className="group border-b border-warm-grey">
      <summary className="type-product flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-5 hover:text-graphite focus-visible:-outline-offset-2 md:py-6 [&::-webkit-details-marker]:hidden">
        {title}
        <PiPlus aria-hidden="true" className="size-5 shrink-0 group-open:hidden" />
        <PiMinus aria-hidden="true" className="hidden size-5 shrink-0 group-open:block" />
      </summary>
      <div className="type-body max-w-2xl pb-7 text-graphite lg:ml-[33.333%]">
        {children}
      </div>
    </details>
  );
}

function measurements(product, { width, depth, height }) {
  const cm = (label, value) => ({ label, value: value + " cm" });

  if (product.subcategory === "rugs") {
    return [cm("Width", width), cm("Length", depth), cm("Thickness", height)];
  }

  const round = product.specifications.some((item) => item.value === "Round");
  if (round) {
    const mirror = product.subcategory === "mirrors";
    return [cm("Diameter", width), mirror ? cm("Depth", depth) : cm("Height", height)];
  }

  const second = product.category === "beds" ? "Length" : "Depth";
  return [cm("Width", width), cm(second, depth), cm("Height", height)];
}

export default function ProductInformation({ product, variant, dimensions }) {
  const { minDays, maxDays } = product.delivery;
  const rows = [
    ...measurements(product, dimensions),
    ...product.specifications,
    { label: "Assembly", value: product.assembly },
  ];

  return (
    <Section contained={false} aria-label="Product information" className="border-t border-warm-grey">
      <InformationRow title="Product details">
        <p>{product.details}</p>
      </InformationRow>

      <InformationRow title="Dimensions & specifications">
        <p className="mb-4 text-ink">{describeVariant(variant)}</p>
        <dl className="divide-y divide-warm-grey">
          {rows.map(({ label, value }) => (
            <div className="grid grid-cols-[2fr_3fr] gap-4 py-3" key={label}>
              <dt>{label}</dt>
              <dd className="text-right text-ink tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </InformationRow>

      <InformationRow title="Materials & care">
        <h3 className="type-utility mb-2 text-ink">Materials</h3>
        <p>{product.materialDetails.join(" and ")}.</p>
        {variant.upholstery && <p>Upholstery — {variant.upholstery}</p>}
        <h3 className="type-utility mt-6 mb-2 text-ink">Care</h3>
        <ul className="list-disc space-y-2 pl-5">
          {product.careInstructions.map((instruction) => (
            <li key={instruction}>{instruction}</li>
          ))}
        </ul>
      </InformationRow>

      <InformationRow title="Delivery & returns">
        <h3 className="type-utility mb-2 text-ink">Estimated delivery</h3>
        <p className="text-ink">{minDays}–{maxDays} business days</p>
        <p className="mt-1">{storePolicies.delivery}</p>
        <h3 className="type-utility mt-6 mb-2 text-ink">Returns</h3>
        <p>{storePolicies.returns} {storePolicies.damage}</p>
      </InformationRow>
    </Section>
  );
}
