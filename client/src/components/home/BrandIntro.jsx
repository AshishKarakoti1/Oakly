import { Link } from "react-router-dom";
import { PiArrowUpRight } from "react-icons/pi";

import Section from "../layout/Section";
import Grid from "../layout/Grid";

const BrandIntro = () => {
  return (
    <Section aria-labelledby="brand-intro-title">
      <Grid>
        <div className="col-span-4 md:col-span-6 lg:col-span-7">
          {/* Section Label */}

          <p className="type-utility mb-5 md:mb-6">
            Our Philosophy
          </p>

          {/* Brand Statement */}

          <h2
            id="brand-intro-title"
            className="type-h2 text-balance"
          >
            Thoughtfully designed furniture for the way we live,
            gather and grow.
          </h2>

          {/* About Link */}

          <Link
            to="/about"
            className="group mt-6 inline-flex items-center gap-2 border-b border-ink pb-1 text-base tracking-subheading md:mt-8 md:text-lg"
          >
            Discover Oakly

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

export default BrandIntro;