import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";

import { useCategories } from "../../hooks/useCatalogue";

const linksFor = (categories) => [
  {
    slug: "all",
    name: "All Products",
    path: "/shop",
  },
  ...categories.map((category) => ({
    slug: category.slug,
    name: category.name,
    path: `/shop/${category.slug}`,
  })),
];

const CategoryNav = ({
  activeCategory,
  isSubcategory = false,
}) => {
  const categoryLinks = linksFor(useCategories().data);
  const { search } = useLocation();
  const navigationRef = useRef(null);
  const activeLinkRef = useRef(null);

  // Keep the active category visible on smaller screens

  useEffect(() => {
    const navigation = navigationRef.current;
    const activeLink = activeLinkRef.current;

    if (!navigation || !activeLink) return;

    const navigationRect =
      navigation.getBoundingClientRect();

    const linkRect =
      activeLink.getBoundingClientRect();

    if (linkRect.left < navigationRect.left) {
      navigation.scrollLeft +=
        linkRect.left - navigationRect.left;
    }

    if (linkRect.right > navigationRect.right) {
      navigation.scrollLeft +=
        linkRect.right - navigationRect.right;
    }
  }, [activeCategory]);

  return (
    <nav
      ref={navigationRef}
      aria-label="Product categories"
      className="scrollbar-hide overflow-x-auto border-b border-warm-grey"
    >
      <ul className="flex w-max min-w-full items-center gap-6 md:gap-8 lg:gap-10">
        {categoryLinks.map((category) => {
          const isActive =
            activeCategory === category.slug;

          return (
            <li key={category.slug}>
              <Link
                ref={isActive ? activeLinkRef : null}
                to={{ pathname: category.path, search }}
                aria-current={
                  isActive
                    ? isSubcategory
                      ? "location"
                      : "page"
                    : undefined
                }
                className={`type-nav relative flex items-center whitespace-nowrap py-4 transition-colors duration-200 focus-visible:-outline-offset-2 ${
                  isActive
                    ? "text-ink"
                    : "text-graphite hover:text-ink"
                }`}
              >
                {category.name}

                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-px bg-ink"
                  />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default CategoryNav;
