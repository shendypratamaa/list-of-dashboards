import { useSearchParams } from "next/navigation";
import { startTransition, useMemo, useOptimistic } from "react";
import { toQuery, type UrlFilter } from "@/lib/url-filter";

/** Keeps a page's filter in the URL, so a reload or a shared link shows the same view. */
export function useUrlFilter<T extends Record<string, string | number>>({ defaults, parse }: UrlFilter<T>) {
  const params = useSearchParams();
  const saved = useMemo(() => parse(params), [parse, params]);
  // Next.js updates the params in a transition. Without the optimistic value, fast typing would lose letters.
  const [filter, showFilter] = useOptimistic(saved);

  const setFilter = (next: T) =>
    startTransition(() => {
      showFilter(next);
      const query = toQuery(next, defaults);
      window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
    });

  return [filter, setFilter] as const;
}
