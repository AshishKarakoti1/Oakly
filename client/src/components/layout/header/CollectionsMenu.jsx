import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";

import Container from "../Container";
import Grid from "../Grid";
import Wordmark from "../../common/Wordmark";

import { collections } from "../../../data/navigation";

const CollectionItem = ({ collection }) => {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="lg:col-span-3">
      {/* Collection image */}

      <div className="aspect-[4/3] overflow-hidden bg-limestone">
        {!imageError ? (
          <img
            src={collection.image}
            alt={collection.alt}
            onError={() => setImageError(true)}
            className="h-full w-full object-cover"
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
      </div>
    </div>
  );
};

const CollectionsMenu = () => {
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
            Room Inspiration
          </h2>
        </div>

        {/* Collection grid */}

        <Grid>
          {collections.map((collection) => (
            <CollectionItem
              key={collection.id}
              collection={collection}
            />
          ))}
        </Grid>
      </Container>
    </motion.div>
  );
};

export default CollectionsMenu;