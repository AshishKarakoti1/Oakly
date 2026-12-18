import { Link } from "react-router-dom";

const CatalogueHeader = ({
  title,
  description,
  breadcrumbs,
}) => {
  return (
    <header className="pt-6 pb-8 md:pt-8 md:pb-10">
      {/* Breadcrumb Navigation */}

      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {breadcrumbs.map((item, index) => {
            const isCurrentPage =
              index === breadcrumbs.length - 1;

            return (
              <li
                key={item.path}
                className="flex items-center gap-2"
              >
                {index > 0 && (
                  <span
                    aria-hidden="true"
                    className="type-utility text-graphite"
                  >
                    /
                  </span>
                )}

                {isCurrentPage ? (
                  <span
                    aria-current="page"
                    className="type-utility text-ink"
                  >
                    {item.label}
                  </span>
                ) : (
                  <Link
                    to={item.path}
                    className="type-utility text-graphite transition-colors duration-200 hover:text-ink hover:underline hover:underline-offset-4"
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Page Introduction */}

      <div className="mt-8 md:mt-12">
        <h1
          id="catalogue-title"
          className="type-h1"
        >
          {title}
        </h1>

        {description && (
          <p className="type-body mt-3 max-w-xl text-graphite md:mt-4">
            {description}
          </p>
        )}
      </div>
    </header>
  );
};

export default CatalogueHeader;