export function checkoutState({ ready, busy, lines, resolution }) {
  if (!ready || busy) return "waiting";
  if (!lines.length) return "empty";
  if (resolution.loading) return "waiting";
  if (resolution.error) return "error";
  if (lines.some((line) => line.unresolved || !line.available)) return "blocked";
  return "ready";
}
