import PageMeta from "../components/common/PageMeta";
import { Link } from "react-router-dom";
import Container from "../components/layout/Container";

const NotFound = () => {
  return (
    <Container className="flex min-h-screen flex-col items-center justify-center text-center">
      <PageMeta title="Page not found" noIndex />
      <p className="type-utility mb-6">
        Error 404
      </p>

      <h1 className="type-display">
        Nothing here.
      </h1>

      <p className="type-body mt-6 max-w-md text-graphite">
        The page you're looking for may have moved or no longer exists.
      </p>

      <Link
        to="/"
        className="type-nav mt-10 bg-ink px-8 py-4 text-ivory transition-colors duration-200 hover:bg-graphite"
      >
        Return Home
      </Link>
    </Container>
  );
};

export default NotFound;