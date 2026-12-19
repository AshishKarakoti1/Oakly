export default function RequestStatus({ state, label, empty }) {
  if (state.loading) {
    return <p role="status" className="type-body py-8 text-graphite">Loading {label}...</p>;
  }
  if (state.error) {
    return (
      <div role="alert" className="type-body py-6 text-graphite">
        <p>{state.error.status === 400 ? "Check your search or filter values." : "Could not load " + label + "."}</p>
        <button type="button" className="min-h-11 underline underline-offset-4" onClick={state.retry}>
          Try again
        </button>
      </div>
    );
  }
  return empty ? <p role="status" className="type-body py-8 text-graphite">{empty}</p> : null;
}
