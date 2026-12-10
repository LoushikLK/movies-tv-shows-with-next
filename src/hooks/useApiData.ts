import { useCallback, useEffect, useState } from "react";

export interface ApiDataState<T = any> {
  data: T;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

const useApiData = <T = any>(url: string | null | undefined): ApiDataState<T> => {
  const [data, setData] = useState<T>({} as T);
  const [loading, setLoading] = useState<boolean>(Boolean(url));
  const [error, setError] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);

  const refetch = useCallback(() => {
    setNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!url) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    let active = true;

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(url, { signal: controller.signal });
        const json = await response.json();
        if (!response.ok) {
          throw new Error(json?.error || json?.message || "Failed to load data");
        }
        if (active) {
          setData(json as T);
        }
      } catch (err: unknown) {
        if ((err as { name?: string })?.name === "AbortError") return;
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load data");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void fetchData();

    return () => {
      active = false;
      controller.abort();
    };
  }, [url, nonce]);

  return { data, loading, error, refetch };
};

export default useApiData;
