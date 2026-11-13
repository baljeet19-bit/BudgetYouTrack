import { useState } from "react";

export function usePagination(items, pageSize, filterKey) {
  const [position, setPosition] = useState(() => ({ page: 1, filterKey }));
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const page = position.filterKey === filterKey ? Math.min(position.page, pageCount) : 1;

  // Keep the clamped page if records are added again after a deletion.
  if (page !== position.page || position.filterKey !== filterKey) {
    setPosition({ page, filterKey });
  }

  const start = (page - 1) * pageSize;
  return {
    itemsOnPage: items.slice(start, start + pageSize),
    page,
    pageCount,
    onPageChange: (nextPage) => setPosition({ page: nextPage, filterKey }),
  };
}
