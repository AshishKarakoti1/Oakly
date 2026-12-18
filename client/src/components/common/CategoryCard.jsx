import { Link } from "react-router-dom";
import { PiArrowUpRight } from "react-icons/pi";

import StoreImage from "./StoreImage";

const CategoryCard = ({ category }) => {
  return (
    <Link
      to={category.path}
      className="group block focus-visible:outline-offset-[-2px]"
    >
      {/* Category Image */}

      <div className="overflow-hidden">
        <StoreImage
          src={category.image}
          alt=""
          label={category.label}
          variant="light"
          className="aspect-4/5 w-full transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      </div>

      {/* Category Name */}

      <div className="mt-3 flex items-center justify-between gap-2 md:mt-4">
        <h3 className="type-product">
          {category.label}
        </h3>

        <PiArrowUpRight
          aria-hidden="true"
          className="size-5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
        />
      </div>
    </Link>
  );
};

export default CategoryCard;