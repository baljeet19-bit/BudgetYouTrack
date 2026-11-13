export function Pagination({ label, page, pageCount, onPageChange }) {
  if (pageCount <= 1) return null;

  return (
    <nav aria-label={label} className="pagination">
      <button type="button" className="control px-3 text-sm" disabled={page === 1} onClick={() => onPageChange(page - 1)}>Previous</button>
      <span className="text-sm text-muted tabular-nums" aria-live="polite" aria-atomic="true">Page {page} of {pageCount}</span>
      <button type="button" className="control px-3 text-sm" disabled={page === pageCount} onClick={() => onPageChange(page + 1)}>Next</button>
    </nav>
  );
}
