'use client';
import { useCallback, useEffect, useState } from 'react';
import { api } from './api';

// Loads data and tracks loading and error states. Pass null to skip the request.
export function useFetch(path) {
  const [state, setState] = useState({ data: null, error: '', loading: Boolean(path) });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!path) return;
    let ignore = false; // drop the answer if a newer request has started
    setState((old) => ({ ...old, loading: true, error: '' }));
    api(path)
      .then((data) => !ignore && setState({ data, error: '', loading: false }))
      .catch((err) => !ignore && setState({ data: null, error: err.message, loading: false }));
    return () => {
      ignore = true;
    };
  }, [path, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { ...state, reload };
}
