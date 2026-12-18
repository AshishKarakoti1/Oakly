import { Link, useLocation, useParams } from "react-router-dom";
import Container from "../components/layout/Container";

const PlaceholderPage = ({ title }) => {
  const { pathname } = useLocation();
  const params = useParams();

  return (
    <Container className="py-section">
      <p className="type-utility mb-6 text-graphite">
        Oakly — Development Preview
      </p>

      <h1 className="type-display">{title}</h1>

      <div className="mt-10 space-y-4">
        <p className="type-body">
          Current route: {pathname}
        </p>

        {Object.entries(params).map(([key, value]) => (
          <p key={key} className="type-body">
            {key}: {value}
          </p>
        ))}
      </div>

      <Link
        to="/"
        className="type-nav mt-10 inline-block border-b border-ink pb-1"
      >
        Back to Home
      </Link>
    </Container>
  );
};

export default PlaceholderPage;