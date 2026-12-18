import { useCallback, useEffect, useState } from "react";

/* Loads data for a screen. Re-loads when `deps` change or reload() is called. */
export function useApi(load, deps = []) {
  const [state, setState] = useState({ key: "", data: null, error: "" });
  const [nonce, setNonce] = useState(0);
  const key = `${JSON.stringify(deps)}#${nonce}`;

  useEffect(() => {
    let cancelled = false;
    load()
      .then((data) => !cancelled && setState({ key, data, error: "" }))
      .catch((err) => !cancelled && setState({ key, data: null, error: err.message }));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const loading = state.key !== key;
  const reload = useCallback(() => setNonce((n) => n + 1), []);
  return { data: state.data, loading, error: loading ? "" : state.error, reload };
}
