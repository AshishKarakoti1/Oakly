import PageMeta from "../components/common/PageMeta";
import RelatedProducts from "../components/product/RelatedProducts";
import ProductInformation from "../components/product/ProductInformation";
import ProductPurchase from "../components/product/ProductPurchase";
import ProductOptions from "../components/product/ProductOptions";
import ProductPhoto from "../components/product/ProductPhoto";
import { useCategories, useProduct, useRelatedProducts } from "../hooks/useCatalogue";
import RequestStatus from "../components/catalogue/RequestStatus";
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import Container from "../components/layout/Container";
import {
  getConfiguration,
  resolveVariant,
} from "../services/products.js";
import { formatPrice } from "../utils/formatPrice.js";
import NotFound from "./NotFound";

export default function ProductDetails() {
  const { slug } = useParams();

  // A different product gets fresh state. Finish changes reuse loaded data.
  return <ProductLoader key={slug} slug={slug} />;
}

function ProductLoader({ slug }) {
  // Separate requests let the main product render even if recommendations fail.
  const product = useProduct(slug);
  const related = useRelatedProducts(slug);
  if (product.error?.code === "PRODUCT_NOT_FOUND" || product.error?.code === "VALIDATION_ERROR") {
    return <NotFound />;
  }
  if (product.loading || product.error) {
    return (
      <Container className="min-h-[60vh] py-16">
        <RequestStatus state={product} label="this product" />
      </Container>
    );
  }
  return <ProductView product={product.data} related={related} />;
}

function ProductView({ product, related }) {
  const { data: categories = [] } = useCategories();
  const { pathname, search, hash, state } = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(search);
  const ids = params.getAll("variant");
  const variant = resolveVariant(product, ids[0]);

  function variantLocation(id) {
    const next = new URLSearchParams(search);
    next.set("variant", id);
    return { pathname, search: "?" + next.toString(), hash };
  }

  if (ids.length !== 1 || ids[0] !== variant.id) {
    return <Navigate replace to={variantLocation(variant.id)} state={state} />;
  }

  const { price, image, dimensions } = getConfiguration(product, variant);

  function selectVariant(id) {
    if (id === variant.id) return;
    navigate(variantLocation(id), { replace: true, state });
  }

  const category = categories.find((item) => item.slug === product.category);

  return (
    <Container className="mb-section md:pt-6">
      <PageMeta title={product.name} description={product.description} image={image?.url} />
      <div className="grid items-start gap-y-5 lg:grid-cols-[3fr_2fr] lg:gap-x-grid">
        <ProductPhoto key={product.id} image={image} name={product.name} />

        <div className="min-w-0 lg:px-5 lg:pt-4 xl:px-9">
          <nav
            aria-label="Breadcrumb"
            className="type-utility flex flex-wrap gap-2 text-graphite"
          >
            <Link to="/" className="hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link to={"/shop/" + product.category} className="hover:underline">
              {category?.name ?? product.category}
            </Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{product.name}</span>
          </nav>

          <h1 className="type-h1 mt-6">{product.name}</h1>
          <p className="type-h3 mt-3" aria-live="polite">
            {formatPrice(price)}
          </p>
          <p className="type-body mt-5 max-w-xl text-graphite">
            {product.description}
          </p>

          <ProductOptions
            product={product}
            variant={variant}
            onSelect={selectVariant}
          />
          <ProductPurchase
            key={variant.id}
            productId={product.id}
            variant={variant}
            price={price}
          />
        </div>
      </div>

      <ProductInformation
        product={product}
        variant={variant}
        dimensions={dimensions}
      />

      <RelatedProducts product={product} state={related} />
    </Container>
  );
}
