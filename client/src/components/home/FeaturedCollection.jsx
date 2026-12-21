import Section from "../layout/Section";
import StoreImage from "../common/StoreImage";

import { featuredCollection } from "../../data/home";

const FeaturedCollection = () => {
  const {
    label,
    title,
    image,
    mobileImage,
    alt,
  } = featuredCollection;

  return (
    <Section aria-labelledby="featured-collection-title">
      <div>
        {/* Collection Image */}

        <div className="overflow-hidden">
          <StoreImage
            src={image}
            mobileSrc={mobileImage}
            alt={alt}
            label="Bedroom — Featured Collection"
            variant="dark"
            className="aspect-4/5 w-full md:aspect-4/3 lg:aspect-video"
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
        </div>
      </div>
    </Section>
  );
};

export default FeaturedCollection;