/**
 * Updates the query string without a navigation. Next.js keeps useSearchParams
 * in step with the History API, so filters respond at once and stay shareable.
 */
export function replaceQuery(query: string) {
  window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query.replace(/^\?/, "")}` : ""}`);
}
