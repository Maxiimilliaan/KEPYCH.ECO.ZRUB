import { useState, useEffect, useCallback, useRef } from 'react';
import axiosClient from '../api/axiosClient';

/**
 * Generic reusable hook for GET requests using axiosClient (or native fetch when absolute URL).
 * Manages data, loading, error states, AbortController cancellation, and manual refetch.
 */
export function useFetch(url, { params = null, enabled = true, useNativeFetch = false } = {}) {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(Boolean(enabled));
  const [error, setError] = useState(null);
  const paramsKey = JSON.stringify(params);
  const abortRef = useRef(null);

  const execute = useCallback(async () => {
    if (!url || !enabled) return null;

    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setError(null);

    try {
      let result;
      if (useNativeFetch) {
        const response = await fetch(url, {
          method: 'GET',
          headers: { Accept: 'application/json' },
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        result = await response.json();
      } else {
        const parsedParams = paramsKey ? JSON.parse(paramsKey) : undefined;
        const response = await axiosClient.get(url, {
          params: parsedParams,
          signal: controller.signal,
        });
        result = response.data;
      }

      setData(result);
      return result;
    } catch (err) {
      if (err?.name === 'AbortError' || err?.name === 'CanceledError') {
        return null;
      }
      setError(err instanceof Error ? err : new Error('Помилка отримання даних'));
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [url, enabled, paramsKey, useNativeFetch]);

  useEffect(() => {
    execute();
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  }, [execute]);

  return { data, isLoading, error, refetch: execute };
}

/**
 * Generic reusable hook for POST mutations using axiosClient.
 * Provides execute(payload), data, isPending, error, isSuccess, and reset().
 */
export function usePost(url) {
  const [data, setData] = useState(null);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const execute = useCallback(
    async payload => {
      setIsPending(true);
      setError(null);
      setIsSuccess(false);

      try {
        const response = await axiosClient.post(url, payload);
        setData(response.data);
        setIsSuccess(true);
        return response.data;
      } catch (err) {
        const normalized = err instanceof Error ? err : new Error('Помилка надсилання даних');
        setError(normalized);
        throw normalized;
      } finally {
        setIsPending(false);
      }
    },
    [url]
  );

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setIsSuccess(false);
  }, []);

  return { execute, data, isPending, error, isSuccess, reset };
}
