import { useEffect, useState } from "react";

// rows of page content
export function paginate(rows, page, pageSize) {
  const start = (page - 1) * pageSize;
  return rows.slice(start, start + pageSize);
}

// nums pages (else 1)
export function pageCount(total, pageSize) {
  return Math.max(1, Math.ceil(total / pageSize));
}

// time (uses hooks), updates every 30s
export function useNow() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30 * 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

export function formatDate(d) {
  return d.toLocaleDateString("sv-SE");
}

export function formatTime(d) {
  return d.toTimeString().slice(0, 5);
}
