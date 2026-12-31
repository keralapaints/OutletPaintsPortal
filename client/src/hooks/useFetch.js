import { useCallback, useEffect, useState } from 'react';
import { errorMessage } from '../api/http.js';

/**
 * Loads data with the given function and loads again whenever deps change.
 *
 * Returns { data, ready, loading, error, reload }.
 *  - data is only ever the result for the *current* deps. While a different date or
 *    outlet is loading, data is null instead of the previous selection's result.
 *  - ready is true once the current deps have loaded (data itself may be null).
 *  - reload() fetches again and keeps showing the current data meanwhile.
 *
 * deps must be simple values (strings, numbers, booleans).
 * Pass enabled: false to hold off, for example until an outlet is chosen.
 */
export function useFetch(fetcher, deps = [], { enabled = true } = {}) {
  const depsKey = JSON.stringify(deps);
  const [state, setState] = useState({ key: null, data: null, error: null, loading: enabled });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!enabled) return undefined;

    let alive = true;
    setState((current) => ({ ...current, loading: true, error: null }));

    fetcher()
      .then((data) => {
        if (alive) setState({ key: depsKey, data, error: null, loading: false });
      })
      .catch((error) => {
        if (alive) setState({ key: null, data: null, error: errorMessage(error), loading: false });
      });

    return () => {
      alive = false;
    };
    // The fetcher is recreated on every render; depsKey is what decides a reload.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [depsKey, enabled, tick]);

  const reload = useCallback(() => setTick((value) => value + 1), []);
  const ready = enabled && state.key === depsKey;

  return {
    data: ready ? state.data : null,
    ready,
    loading: enabled && (state.loading || (!ready && !state.error)),
    error: enabled ? state.error : null,
    reload,
  };
}
