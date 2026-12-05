import { useEffect, useState } from "react";

export function useApiQuery(load, key) {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState(null);
  const current = result?.key === key && result?.version === version ? result : null;

  useEffect(() => {
    if (key === null) return;
    const controller = new AbortController();
    load(key, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ key, version, data });
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setResult({ key, version, error: error.response?.data?.message || "Could not load data." });
        }
      });
    return () => controller.abort();
  }, [load, key, version]);

  return {
    data: current?.data,
    error: current?.error,
    loading: key !== null && !current,
    reload: () => setVersion((previous) => previous + 1),
  };
}
