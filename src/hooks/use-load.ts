import { useEffect, useState } from "react";

export type LoadState<T> = { status: "loading" } | { status: "failed" } | { status: "ready"; data: T };

/** Loads data once and offers another try after a failure. Pass a function defined outside the component. */
export function useLoad<T>(load: () => Promise<T>) {
  const [state, setState] = useState<LoadState<T>>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    load().then(
      (data) => {
        if (!ignore) setState({ status: "ready", data });
      },
      () => {
        if (!ignore) setState({ status: "failed" });
      },
    );
    return () => {
      ignore = true;
    };
  }, [load, attempt]);

  const retry = () => {
    setState({ status: "loading" });
    setAttempt((current) => current + 1);
  };

  const update = (change: (data: T) => T) =>
    setState((current) => (current.status === "ready" ? { status: "ready", data: change(current.data) } : current));

  return { state, retry, update };
}
