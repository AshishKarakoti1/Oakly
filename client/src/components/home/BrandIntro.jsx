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
        </div>
      </Grid>
    </Section>
  );
};

export default BrandIntro;