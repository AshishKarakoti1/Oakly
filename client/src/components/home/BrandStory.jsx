import { Link } from "react-router-dom";
import { PiArrowUpRight } from "react-icons/pi";

import Section from "../layout/Section";
import Grid from "../layout/Grid";
import StoreImage from "../common/StoreImage";

const BrandStory = () => {
  return (
    <Section
      aria-labelledby="brand-story-title"
      className="pb-section"
    >
      <Grid className="items-center gap-y-8 md:gap-y-10">
        {/* Editorial Image */}

        <div className="col-span-4 md:col-span-4 lg:col-span-7">
          <StoreImage
            label="Oakly — Material & Design Details"
            variant="light"
            className="aspect-4/3 w-full"
          />
        </div>

        {/* Brand Content */}

        <div className="col-span-4 md:col-span-4 md:pl-6 lg:col-span-4 lg:col-start-9 lg:pl-0">
          <p className="type-utility mb-5 md:mb-6">
            Our Approach
          </p>

          <h2
            id="brand-story-title"
            className="type-h2 text-balance"
          >
            Considered down to the details.
          </h2>

          <p className="type-body mt-5 max-w-md text-graphite md:mt-6">
            The curve of an armrest. The grain of a tabletop.
            The way a chair feels at the end of a long day.
            At Oakly, these are the details we start with.
          </p>

          {/* About Link */}

          <Link
            to="/about"
            className="group mt-6 inline-flex items-center gap-2 border-b border-ink pb-1 text-base tracking-subheading md:mt-8 md:text-lg"
          >
            About Oakly

            <PiArrowUpRight
              aria-hidden="true"
              className="size-5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5 motion-reduce:transition-none"
            />
          </Link>
        </div>
      </Grid>
    </Section>
  );
};

export default BrandStory;