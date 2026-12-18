import Container from "./Container";

const Section = ({
  children,
  className = "",
  contained = true,
  ...props
}) => {
  return (
    <section className={`mt-section ${className}`} {...props}>
      {contained ? <Container>{children}</Container> : children}
    </section>
  );
};

export default Section;