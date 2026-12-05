import FieldError from "./FieldError.jsx";

export default function ApiStatus({ query, label }) {
  if (query.loading) return <p role="status">Loading {label}…</p>;
  if (!query.error) return null;
  return (
    <div>
      <FieldError message={query.error} />
      <button type="button" className="control mt-2 px-3 py-2" onClick={query.reload}>
        Retry {label}
      </button>
    </div>
  );
}
