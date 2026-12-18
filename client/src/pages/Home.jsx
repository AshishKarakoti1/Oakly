import Wordmark from "../components/common/Wordmark";

const Home = () => {
  return (
    <div>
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
    </div>
  );
};

export default Home;