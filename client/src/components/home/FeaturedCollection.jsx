import { Link } from "react-router-dom";
import { PiArrowUpRight } from "react-icons/pi";

import Section from "../layout/Section";
import StoreImage from "../common/StoreImage";

import { featuredCollection } from "../../data/home";

const FeaturedCollection = () => {
  const {
    label,
    title,
    linkText,
    path,
    image,
    mobileImage,
    alt,
  } = featuredCollection;

  return (
    <Section aria-labelledby="featured-collection-title">
      <Link
        to={path}
        className="group block"
      >
        {/* Collection Image */}

        <div className="overflow-hidden">
          <StoreImage
            src={image}
            mobileSrc={mobileImage}
            alt={alt}
            label="Bedroom — Featured Collection"
            variant="dark"
            className="aspect-4/5 w-full transition-transform duration-300 group-hover:scale-[1.015] motion-reduce:transition-none motion-reduce:group-hover:scale-100 md:aspect-4/3 lg:aspect-video"
          />
        </div>

        {/* Collection Content */}

        <div className="mt-5 flex flex-col items-start gap-5 md:mt-6 md:flex-row md:items-end md:justify-between md:gap-8">
          <div>
            <p className="type-utility mb-3">
              {label}
            </p>

            <h2
              id="featured-collection-title"
              className="type-h2 text-balance"
            >
              {title}
            </h2>
          </div>

          {/* Collection Link */}

          <span className="inline-flex shrink-0 items-center gap-2 border-b border-ink pb-1 text-base tracking-subheading md:text-lg">
            {linkText}

            <PiArrowUpRight
              aria-hidden="true"
              className="size-5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5 motion-reduce:transition-none"
            />
          </span>
        </div>
      </Link>
    </Section>
  );
};

export default FeaturedCollection;