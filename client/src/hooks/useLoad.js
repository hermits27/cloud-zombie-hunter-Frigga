import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Loads data and tracks loading and error states.
 * `load` must be stable (defined outside the component, or in useCallback).
 */
export function useLoad(load) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const latestCall = useRef(0);

  const reload = useCallback(async () => {
    // If the user types quickly, an old slow answer must not replace a new one.
    const call = ++latestCall.current;
    setState((current) => ({ ...current, error: null, loading: true }));

    try {
      const data = await load();
      if (call === latestCall.current) setState({ data, error: null, loading: false });
    } catch (error) {
      if (call === latestCall.current) setState({ data: null, error, loading: false });
    }
  }, [load]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { ...state, reload };
}
