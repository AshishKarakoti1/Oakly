import { useState } from "react";
import { Link } from "react-router-dom";
import { PiArrowUpRight } from "react-icons/pi";
import { motion, useReducedMotion } from "motion/react";

import Container from "../Container";
import Grid from "../Grid";
import Wordmark from "../../common/Wordmark";

import {
  shopCategories,
  shopFeatured,
} from "../../../data/navigation";

const columnWidths = [
  "lg:col-span-3",
  "lg:col-span-2",
  "lg:col-span-2",
];

const ShopMegaMenu = ({ onClose }) => {
  const [imageError, setImageError] = useState(false);

  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      id="shop-mega-menu"
      initial={{
        opacity: 0,
        y: reduceMotion ? 0 : -8,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      exit={{
        opacity: 0,
        y: reduceMotion ? 0 : -6,
      }}
      transition={{
        duration: reduceMotion ? 0 : 0.22,
        ease: [0.25, 0.1, 0.25, 1],
      }}
      className="absolute inset-x-0 top-full z-20 hidden max-h-[calc(100dvh-120px)] overflow-y-auto border-y border-warm-grey bg-ivory lg:block"
    >
      <Container>
        <Grid className="py-10 xl:py-12">
          {/* Category columns */}

          {shopCategories.map((category, index) => (
            <div
              key={category.title}
              className={columnWidths[index]}
            >
              <h2 className="type-utility mb-5 text-graphite">
                {category.title}
              </h2>

              <ul className="flex flex-col gap-1">
                {category.links.map((link) => (
                  <li key={link.path}>
                    <Link
                      to={link.path}
                      onClick={onClose}
                      className="group inline-flex min-h-9 items-center text-lg leading-tight text-ink"
                    >
                      <span className="relative">
                        {link.label}

                        <span
                          aria-hidden="true"
                          className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-current transition-transform duration-200 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none"
                        />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Featured collection */}

          <div className="lg:col-span-5">
            <Link
              to={shopFeatured.path}
              onClick={onClose}
              className="group block"
            >
              <div className="aspect-[16/9] overflow-hidden bg-limestone">
                {!imageError ? (
                  <img
                    src={shopFeatured.image}
                    alt={shopFeatured.alt}
                    onError={() => setImageError(true)}
                    className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-sky-blue">
                    <Wordmark className="w-2/5 text-ink" />
                  </div>
                )}
              </div>

              <div className="mt-3 flex items-center justify-between">
                <span className="type-nav font-medium text-ink">
                  {shopFeatured.title}
                </span>

                <PiArrowUpRight
                  size={20}
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                />
              </div>
            </Link>
          </div>
        </Grid>
      </Container>
    </motion.div>
  );
};

export default ShopMegaMenu;