import { Link } from "react-router-dom";
import { PiArrowUpRight } from "react-icons/pi";

const SectionHeader = ({
  id,
  title,
  link,
  linkText = "View All",
}) => {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 md:mb-8">
      <h2
        id={id}
        className="type-h2"
      >
        {title}
      </h2>

      {link && (
        <Link
          to={link}
          aria-label={`${linkText} — ${title}`}
          className="group inline-flex shrink-0 items-center gap-2 border-b border-ink pb-1 text-sm tracking-subheading md:text-base"
        >
          {linkText}

          <PiArrowUpRight
            aria-hidden="true"
            className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5 motion-reduce:transition-none md:size-5"
          />
        </Link>
      )}
    </div>
  );
};

export default SectionHeader;