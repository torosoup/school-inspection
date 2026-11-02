import { useEffect, useState } from "react";

// Plukker ut radene for én side i tabellen
export function paginate(rows, page, pageSize) {
  const start = (page - 1) * pageSize;
  return rows.slice(start, start + pageSize);
}

// Antall sider – alltid minst 1, også når listen er tom
export function pageCount(total, pageSize) {
  return Math.max(1, Math.ceil(total / pageSize));
}

// Hook som gir nåværende tidspunkt og oppdaterer seg hvert 30. sekund
export function useNow() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30 * 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

// "2026-11-02" i lokal tid ("sv-SE" gir ISO-format)
export function formatDate(d) {
  return d.toLocaleDateString("sv-SE");
}

// "21:58"
export function formatTime(d) {
  return d.toTimeString().slice(0, 5);
}
