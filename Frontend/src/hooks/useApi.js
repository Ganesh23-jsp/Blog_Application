import { useCallback, useEffect, useState } from "react";

<<<<<<< HEAD
// Fetch API data and manage loading, error, and reload states
=======
/* Loads data for a screen. Re-loads when `deps` change or reload() is called. */
>>>>>>> origin/main
export function useApi(load, deps = []) {
  const [state, setState] = useState({ key: "", data: null, error: "" });
  const [nonce, setNonce] = useState(0);

  // Generate a unique key whenever dependencies or the reload counter change
  const key = `${JSON.stringify(deps)}#${nonce}`;

  useEffect(() => {
    let cancelled = false;

    // Execute the API request and update the state when it completes
    load()
      .then((data) => !cancelled && setState({ key, data, error: "" }))
      .catch((err) => !cancelled && setState({ key, data: null, error: err.message }));

    // Prevent state updates if the component unmounts or the request becomes outdated
    return () => {
      cancelled = true;
    };
  }, [key]);

  // Treat the request as loading until data for the current key is available
  const loading = state.key !== key;

  // Trigger another API request by incrementing the reload counter
  const reload = useCallback(() => setNonce((n) => n + 1), []);

  return { data: state.data, loading, error: loading ? "" : state.error, reload };
}