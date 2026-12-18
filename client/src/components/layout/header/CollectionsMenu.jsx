import { useState } from "react";
import { Link } from "react-router-dom";
import { PiArrowUpRight } from "react-icons/pi";
import { motion, useReducedMotion } from "motion/react";

import Container from "../Container";
import Grid from "../Grid";
import Wordmark from "../../common/Wordmark";

import { collections } from "../../../data/navigation";

const CollectionItem = ({ collection, onClose }) => {
  const [imageError, setImageError] = useState(false);

  return (
    <Link
      to={collection.path}
      onClick={onClose}
      className="group block lg:col-span-3"
    >
      {/* Collection image */}

      <div className="aspect-[4/3] overflow-hidden bg-limestone">
        {!imageError ? (
          <img
            src={collection.image}
            alt={collection.alt}
            onError={() => setImageError(true)}
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-sky-blue">
            <Wordmark className="w-2/5 text-ink" />
          </div>
        )}
      </div>

      {/* Collection title */}

      <div className="mt-3 flex items-center justify-between">
        <span className="type-nav font-medium text-ink">
          {collection.title}
        </span>

        <PiArrowUpRight
          size={20}
          aria-hidden="true"
          className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
        />
      </div>
    </Link>
  );
};

const CollectionsMenu = ({ onClose }) => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      id="collections-mega-menu"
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
      <Container className="py-10 xl:py-12">
        {/* Section header */}

        <div className="mb-6 flex items-center justify-between">
          <h2 className="type-utility text-graphite">
            Shop by Room
          </h2>

          <Link
            to="/collections"
            onClick={onClose}
            className="group type-nav inline-flex items-center gap-2 text-ink"
          >
            <span className="relative">
              View All Collections

              <span
                aria-hidden="true"
                className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-current transition-transform duration-200 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none"
              />
            </span>

            <PiArrowUpRight
              size={18}
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
            />
          </Link>
        </div>

        {/* Collection grid */}

        <Grid>
          {collections.map((collection) => (
            <CollectionItem
              key={collection.id}
              collection={collection}
              onClose={onClose}
            />
          ))}
        </Grid>
      </Container>
    </motion.div>
  );
};

export default CollectionsMenu;