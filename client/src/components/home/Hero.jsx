import { Link } from "react-router-dom";
import { PiArrowUpRight } from "react-icons/pi";

import Container from "../layout/Container";
import StoreImage from "../common/StoreImage";

const Hero = () => {
  return (
    <section aria-labelledby="hero-title">
      <Link
        to="/shop/sofas"
        className="group relative block overflow-hidden focus-visible:outline-offset-[-4px]"
      >
        {/* Campaign Image */}

        <StoreImage
          src="/images/unsplash/hero.webp"
          mobileSrc="/images/unsplash/hero-mobile.webp"
          alt="Cream sectional and round coffee table in a bright living room"
          label="Living Room — Hero Image"
          variant="dark"
          priority
          className="aspect-4/5 w-full md:aspect-4/3 md:object-[90%_center] lg:aspect-video lg:object-center"
        />

        {/* Keep the ivory link legible over the sunlit rug. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/55 via-black/0 via-40% to-transparent" />

        <div className="absolute inset-x-0 bottom-0 text-ivory">
          <Container>
            <div className="flex flex-col items-start gap-4 pb-7 md:gap-5 md:pb-9 lg:gap-6 lg:pb-12">
              <h1
                id="hero-title"
                className="type-utility"
              >
                The Living Room Collection
              </h1>

              <span className="inline-flex items-center gap-2 border-b border-current pb-1 text-lg leading-tight tracking-subheading md:text-xl lg:text-2xl">
                Shop Sofas & Sectionals

                <PiArrowUpRight
                  aria-hidden="true"
                  className="size-5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5 motion-reduce:transition-none lg:size-6"
                />
              </span>
            </div>
          </Container>
        </div>
      </Link>
    </section>
  );
};

export default Hero;