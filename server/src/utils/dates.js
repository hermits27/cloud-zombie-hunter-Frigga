export const DAY_IN_MS = 24 * 60 * 60 * 1000;

// Full days between two dates. Never negative.
export function daysBetween(from, to) {
  const difference = new Date(to).getTime() - new Date(from).getTime();
  return Math.max(0, Math.floor(difference / DAY_IN_MS));
}
