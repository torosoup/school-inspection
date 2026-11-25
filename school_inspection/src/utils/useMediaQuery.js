import { useEffect, useState } from "react";

// RESPONSIVE (new file): true while the CSS media query matches, like "(max-width: 600px)".
// Only for things CSS can't change, like the size of a recharts axis. Prefer CSS otherwise.
export function useMediaQuery(query) {
  // matchMedia doesn't exist in the tests
  const [matches, setMatches] = useState(() => window.matchMedia?.(query).matches ?? false);

  useEffect(() => {
    const mediaQuery = window.matchMedia?.(query);
    if (!mediaQuery) {
      return undefined;
    }
    const update = () => setMatches(mediaQuery.matches);
    update();
    mediaQuery.addEventListener("change", update);
    return () => mediaQuery.removeEventListener("change", update);
  }, [query]);

  return matches;
}
