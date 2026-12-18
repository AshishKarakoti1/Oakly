import CatalogueEmpty from "../components/catalogue/CatalogueEmpty";
import SearchForm from "../components/catalogue/SearchForm";
import { useParams, useSearchParams } from "react-router-dom";

import Container from "../components/layout/Container";

import CatalogueHeader from "../components/catalogue/CatalogueHeader";
import CategoryNav from "../components/catalogue/CategoryNav";
import CatalogueToolbar from "../components/catalogue/CatalogueToolbar";
import ProductGrid from "../components/catalogue/ProductGrid";

import { categories } from "../data/categories";
import { getCatalogue, readFilters } from "../services/catalogue";

import NotFound from "./NotFound";

const Catalogue = ({ searchPage = false }) => {
  const { category: categorySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  // Find the primary category

  const primaryCategory = categories.find(
    (category) => category.slug === categorySlug,
  );

  // Find the parent of a subcategory

  const parentCategory = categories.find((category) =>
    category.subcategories.some(
      (subcategory) => subcategory.slug === categorySlug,
    ),
  );

  // Find the selected subcategory

  const selectedSubcategory = parentCategory?.subcategories.find(
    (subcategory) => subcategory.slug === categorySlug,
  );

  // Handle invalid category URLs

  if (categorySlug && !primaryCategory && !selectedSubcategory) {
    return <NotFound />;
  }

  // Page information

  const filters = readFilters(searchParams);
  const query = filters.query;
  const title = searchPage
    ? query
      ? "Search results"
      : "Search"
    : (selectedSubcategory?.name ?? primaryCategory?.title ?? "Shop All");

  const description =
    searchPage || query || selectedSubcategory
      ? null
      : (primaryCategory?.description ??
        "Explore furniture and finishing touches for every room, designed for the way you live.");

  // Active navigation category

  const activeCategory = primaryCategory?.slug ?? parentCategory?.slug ?? "all";

  const visibleProducts = getCatalogue({
    category: activeCategory === "all" ? undefined : activeCategory,
    subcategory: selectedSubcategory?.slug,
    filters,
  });

  const handleSortChange = (sort) => {
    const next = new URLSearchParams(searchParams);

    if (sort === "featured") {
      next.delete("sort");
    } else {
      next.set("sort", sort);
    }

    setSearchParams(next);
  };

  // Breadcrumb navigation

  const breadcrumbs = [
    {
      label: "Home",
      path: "/",
    },
    {
      label: "Shop All",
      path: "/shop",
    },
  ];

  if (searchPage) {
    breadcrumbs[1] = { label: "Search", path: "/search" };
  }

  if (primaryCategory) {
    breadcrumbs.push({
      label: primaryCategory.name,
      path: `/shop/${primaryCategory.slug}`,
    });
  }

  if (selectedSubcategory) {
    breadcrumbs.push(
      {
        label: parentCategory.name,
        path: `/shop/${parentCategory.slug}`,
      },
      {
        label: selectedSubcategory.name,
        path: `/shop/${selectedSubcategory.slug}`,
      },
    );
  }

  return (
    <Container>
      {/* Catalogue Introduction */}

      <CatalogueHeader
        title={title}
        description={description}
        breadcrumbs={breadcrumbs}
      />

      {(searchPage || query) && (
        <div className="mb-6 max-w-3xl">
          <SearchForm key={query} initialQuery={query} />
        </div>
      )}

      {/* Category Navigation */}

      <CategoryNav
        activeCategory={activeCategory}
        isSubcategory={Boolean(selectedSubcategory)}
      />

      {(!searchPage || query) && (
        <CatalogueToolbar
          count={visibleProducts.length}
          category={activeCategory === "all" ? undefined : activeCategory}
          subcategory={selectedSubcategory?.slug}
          sort={filters.sort}
          onSortChange={handleSortChange}
        />
      )}

      {/* Product Grid */}

      <div className="pb-section">
        {(searchPage && !query) || visibleProducts.length === 0 ? (
          <CatalogueEmpty
            prompt={searchPage && !query}
            category={activeCategory === "all" ? undefined : activeCategory}
            subcategory={selectedSubcategory?.slug}
          />
        ) : (
          <ProductGrid
            key={JSON.stringify([query, filters.colors, filters.inStock])}
            products={visibleProducts}
          />
        )}
      </div>
    </Container>
  );
};

export default Catalogue;
