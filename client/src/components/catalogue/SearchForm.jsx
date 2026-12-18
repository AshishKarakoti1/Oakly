import { useNavigate } from "react-router-dom";
import { PiArrowRight } from "react-icons/pi";

export default function SearchForm({ value, onChange, initialQuery }) {
  const navigate = useNavigate();

  function submit(event) {
    event.preventDefault();
    const q = new FormData(event.currentTarget).get("q").trim();
    if (q) navigate("/search?" + new URLSearchParams({ q }));
  }

  return (
    <form role="search" onSubmit={submit}
      className="flex items-center gap-3 border-b border-ink py-2 focus-within:shadow-[0_1px_currentColor]">
      <input type="search" name="q" aria-label="Search products"
        placeholder="Search furniture and decor" maxLength={120}
        defaultValue={initialQuery} value={value} onChange={(e) => onChange?.(e.target.value)}
        className="min-w-0 flex-1 bg-transparent text-xl outline-none focus-visible:outline-none md:text-4xl" />
      <button type="submit" aria-label="Search all products"
        className="flex size-11 items-center justify-center">
        <PiArrowRight size={26} aria-hidden="true" />
      </button>
    </form>
  );
}

