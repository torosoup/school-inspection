import { useLayoutEffect, useRef, useState } from "react";

// RESPONSIVE (new file): whether an element is narrower than limit (in pixels). Put ref on the element.
// Follows the element's own width, not the screen's, so it also works in popups and columns.
export function useIsNarrow(limit) {
  const ref = useRef(null);
  const [isNarrow, setIsNarrow] = useState(false);

  useLayoutEffect(() => {
    const element = ref.current;
    // ResizeObserver doesn't exist in the tests
    if (!element || typeof ResizeObserver === "undefined") {
      return undefined;
    }
    // A hidden element (like the report's print copy) has width 0 and isn't counted as narrow
    const update = () => setIsNarrow(element.clientWidth > 0 && element.clientWidth < limit);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [limit]);

  return { ref, isNarrow };
}
