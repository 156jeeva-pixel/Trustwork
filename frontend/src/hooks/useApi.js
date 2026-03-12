import { useState, useEffect, useCallback } from 'react';

export function useApi(apiFn, deps = []) {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true); setError(null);
    try   { const r = await apiFn(); setData(r.data ?? r); }
    catch (e) { setError(e.message); }
    finally   { setLoading(false); }
  // eslint-disable-next-line
  }, deps);

  useEffect(() => { fetch(); }, [fetch]);
  return { data, loading, error, refetch: fetch };
}

export function useMutation(apiFn, { onSuccess, onError } = {}) {
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const mutate = async (...args) => {
    setLoading(true); setError(null);
    try {
      const r = await apiFn(...args);
      onSuccess?.(r);
      return r;
    } catch (e) {
      setError(e.message);
      onError?.(e.message);
    } finally { setLoading(false); }
  };

  return { mutate, loading, error };
}
