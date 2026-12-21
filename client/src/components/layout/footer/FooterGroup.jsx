import { Link } from "react-router-dom";
import { PiPlus, PiMinus } from "react-icons/pi";
import { motion, useReducedMotion } from "motion/react";

const FooterGroup = ({ group, activeGroup, onToggle }) => {
  const isOpen = activeGroup === group.id;
  const reduceMotion = useReducedMotion();

  const links = (
    <ul className="flex flex-col md:gap-3">
      {group.links.map((link) => (
        <li key={link.label}>
          {link.path ? (
            <Link
              to={link.path}
              className="group inline-flex min-h-11 items-center text-base text-ink md:min-h-0"
            >
              <span className="relative">
                {link.label}

                <span
                  aria-hidden="true"
                  className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-current transition-transform duration-200 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none"
                />
              </span>
            </Link>
          ) : (
            <span className="inline-flex min-h-11 items-center text-base text-ink md:min-h-0">
              {link.label}
            </span>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <div className="col-span-4 border-b border-warm-grey md:border-0 lg:col-span-3">
      {/* Desktop and tablet */}

      <div className="hidden md:block">
        <h2 className="type-utility mb-6 text-graphite">
          {group.title}
        </h2>

        {links}
      </div>

      {/* Mobile */}

      <div className="md:hidden">
        <h2>
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls={`footer-${group.id}`}
            onClick={() => onToggle(group.id)}
            className="type-utility flex min-h-15 w-full items-center justify-between text-left text-ink"
          >
            {group.title}

            {isOpen ? (
              <PiMinus size={20} aria-hidden="true" />
            ) : (
              <PiPlus size={20} aria-hidden="true" />
            )}
          </button>
        </h2>

        <motion.div
          id={`footer-${group.id}`}
          initial={false}
          animate={{
            height: isOpen ? "auto" : 0,
            opacity: isOpen ? 1 : 0,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.25,
            ease: [0.25, 0.1, 0.25, 1],
          }}
          inert={!isOpen}
          className="overflow-hidden"
        >
          <div className="px-1 pb-5">
            {links}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default FooterGroup;