import { useCallback, useState } from "react";

type HttpMethod = "POST" | "GET" | "PATCH" | "DELETE";

export function useBackendRequest<TResponse = unknown, TBody = unknown>() {
  const [data, setData] = useState<TResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const request = useCallback(
    async (method: HttpMethod, url: string, body?: TBody | null) => {
      setLoading(true);
      setError(null);

      try {
        const options: RequestInit = {
          method,
          headers: {
            "Content-Type": "application/json",
          },
        };

        if (method !== "GET" && body !== undefined && body !== null) {
          options.body = JSON.stringify(body);
        }

        const response = await fetch(url, options);

        if (!response.ok) {
          throw new Error(`HTTP error: ${response.status}`);
        }

        const result: TResponse =
          response.status === 204 ? (null as TResponse) : await response.json();

        setData(result);
        return result;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Request failed";
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { request, data, error, loading };
}
