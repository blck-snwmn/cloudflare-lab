import { useEffect, useState } from "react";

type State<T> =
  | { status: "loading" }
  | { status: "ok"; data: T }
  | { status: "error"; error: string };

export function useJson<T>(path: string): State<T> {
  const [state, setState] = useState<State<T>>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      try {
        const res = await fetch(path, { signal: controller.signal });
        if (!res.ok) {
          throw new Error(`${res.status} ${res.statusText}`);
        }
        const data: T = await res.json();
        setState({ status: "ok", data });
      } catch (error) {
        if (!controller.signal.aborted) {
          setState({ status: "error", error: String(error) });
        }
      }
    };
    void load();
    return () => controller.abort();
  }, [path]);

  return state;
}
