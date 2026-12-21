import { useState } from 'react';

// Long enough for the slowest bury or resurrect animation in styles.css.
const FAREWELL_MS = 1700;

/**
 * Keeps a resource on screen for a moment after an action, so its animation
 * can finish, then loads the new list.
 */
export function useFarewell(reload) {
  const [leaving, setLeaving] = useState(null);

  async function sayFarewell(kind, resource) {
    setLeaving({ kind, id: resource.id });
    await new Promise((resolve) => setTimeout(resolve, FAREWELL_MS));
    await reload();
    setLeaving(null);
  }

  return { leaving, sayFarewell };
}
