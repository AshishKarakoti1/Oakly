import { useEffect, useRef, useState } from "react";
import { PiArrowLeft, PiArrowRight } from "react-icons/pi";

import Section from "../layout/Section";
import CategoryCard from "../common/CategoryCard";

import RequestStatus from "../catalogue/RequestStatus";
import { useCategories } from "../../hooks/useCatalogue";
import { homeCategories as featured } from "../../data/home";

const ShopByCategory = () => {
  const state = useCategories();
  // Keep the editorial order and placeholders, using live headings and links.
  const homeCategories = featured.flatMap((card) => {
    const category = state.data?.find((item) => card.path === "/shop/" + item.slug);
    return category ? [{ ...card, path: "/shop/" + category.slug, label: category.title }] : [];
  });
  const sliderRef = useRef(null);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  useEffect(() => {
    const slider = sliderRef.current;

    if (!slider) return;

    const updateScrollState = () => {
      const { scrollLeft, scrollWidth, clientWidth } = slider;

      setCanScrollLeft(scrollLeft > 1);

      setCanScrollRight(
        scrollLeft + clientWidth < scrollWidth - 1
      );
    };

    const resizeObserver = new ResizeObserver(updateScrollState);

    resizeObserver.observe(slider);

    slider.addEventListener("scroll", updateScrollState);

    return () => {
      resizeObserver.disconnect();

      slider.removeEventListener("scroll", updateScrollState);
    };
  }, [homeCategories.length]);

  const scrollCategories = (direction) => {
    const slider = sliderRef.current;

    if (!slider || slider.children.length < 2) return;

    const firstCard = slider.children[0];
    const secondCard = slider.children[1];

    const scrollAmount =
      secondCard.offsetLeft - firstCard.offsetLeft;

    slider.scrollBy({
      left: direction * scrollAmount,
      behavior: window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
        ? "instant"
        : "smooth",
    });
  };

  return (
    <Section aria-labelledby="categories-title">
      {/* Section Header */}

      <div className="mb-6 flex items-center justify-between gap-4 md:mb-8">
        <h2 id="categories-title" className="type-h2">
          Shop by Category
        </h2>

        {/* Slider Controls */}

        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            aria-label="Previous categories"
            aria-controls="category-slider"
            disabled={!canScrollLeft}
            onClick={() => scrollCategories(-1)}
            className="flex size-11 items-center justify-center transition-opacity duration-200 enabled:hover:opacity-60 disabled:opacity-25"
          >
            <PiArrowLeft
              aria-hidden="true"
              className="size-6"
            />
          </button>

          <button
            type="button"
            aria-label="Next categories"
            aria-controls="category-slider"
            disabled={!canScrollRight}
            onClick={() => scrollCategories(1)}
            className="flex size-11 items-center justify-center transition-opacity duration-200 enabled:hover:opacity-60 disabled:opacity-25"
          >
            <PiArrowRight
              aria-hidden="true"
              className="size-6"
            />
          </button>
        </div>
      </div>

      {!homeCategories.length && (
        <RequestStatus state={state} label="categories" empty="No categories available." />
      )}

      <ul
        ref={sliderRef}
        id="category-slider"
        className="scrollbar-hide grid snap-x snap-mandatory auto-cols-[65%] grid-flow-col gap-grid overflow-x-auto md:auto-cols-[calc((100%_-_2_*_var(--grid-gap))_/_3)] lg:auto-cols-[calc((100%_-_3_*_var(--grid-gap))_/_4)]"
      >
        {homeCategories.map((category) => (
          <li
            key={category.path}
            className="min-w-0 snap-start"
          >
            <CategoryCard category={category} />
          </li>
        ))}
      </ul>
    </Section>
  );
};

export default ShopByCategory;