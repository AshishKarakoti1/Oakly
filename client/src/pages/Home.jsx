import Wordmark from "../components/common/Wordmark";
import Container from "../components/layout/Container";

const Home = () => {
  return (
    <div>
      {/* Navbar Preview */}

      <header className="border-b border-warm-grey">
        <Container className="flex h-20 items-center justify-between">
          <Wordmark className="w-28 text-ink md:w-36" />

          <span className="type-utility">
            Navigation Preview
          </span>
        </Container>
      </header>

      {/* Primary Wordmark */}

      <section className="flex min-h-[55vh] items-center justify-center bg-ivory px-page">
        <Wordmark className="w-full max-w-150 text-ink" />
      </section>

      {/* Inverted Wordmark */}

      <section className="flex min-h-[55vh] items-center justify-center bg-ink px-page">
        <Wordmark className="w-full max-w-150 text-ivory" />
      </section>

      {/* Campaign Wordmark */}

      <section className="flex min-h-[55vh] items-center justify-center bg-sky-blue px-page">
        <Wordmark className="w-full max-w-150 text-ink" />
      </section>

      {/* Footer Preview */}

      <footer className="bg-ivory py-section">
        <Container>
          <Wordmark className="w-full text-ink" />
        </Container>
      </footer>
    </div>
  );
};

export default Home;