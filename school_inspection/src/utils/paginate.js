// Rows for one page, plus the page actually shown. The page is clamped to the
// last page so a shorter list (e.g. another school) never points past the end.
export function paginate(rows, page, pageSize) {
  const totalPages = pageCount(rows.length, pageSize);
  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const start = (currentPage - 1) * pageSize;
  return {
    rows: rows.slice(start, start + pageSize),
    currentPage,
    totalPages,
  };
}

// nums pages (else 1)
export function pageCount(total, pageSize) {
  return Math.max(1, Math.ceil(total / pageSize));
}
