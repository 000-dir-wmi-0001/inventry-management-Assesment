"use client";
import { useState, useCallback } from "react";

type State<T> = { data: T | null; loading: boolean; error: string | null };

export function useAsync<T>() {
  const [state, setState] = useState<State<T>>({ data: null, loading: false, error: null });

  const run = useCallback(async (fn: () => Promise<T>) => {
    setState({ data: null, loading: true, error: null });
    try {
      const data = await fn();
      setState({ data, loading: false, error: null });
      return data;
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      setState({ data: null, loading: false, error: msg });
      throw e;
    }
  }, []);

  return { ...state, run };
}
