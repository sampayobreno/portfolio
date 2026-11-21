import { useCallback, useEffect, useRef, useState } from "react";

import type { Result, SuggestionCandidate, SuggestionState } from "./types";

export interface UseSuggestionOptions<T> {
  /** Looks for a candidate. Must honour `signal`: it is aborted on unmount and on retry. */
  fetcher: (signal: AbortSignal) => Promise<Result<T>>;
  /**
   * The person's own value: pass the live field value. `accept` snapshots it, and `undo` restores
   * that snapshot even if the host has since written the accepted value back into `original`.
   */
  original: T;
  /** Candidates below this confidence (0..1) become `lowConfidence` instead of `suggested`. */
  minConfidence: number;
}

export interface UseSuggestionResult<T> {
  state: SuggestionState;
  suggestion: SuggestionCandidate<T> | undefined;
  /**
   * The value to render. While `accepted`: the accepted value. Right after `undo`: the pre-accept
   * snapshot, until the host passes a different `original` (it wrote the snapshot back, or the
   * person typed). Otherwise: `original`.
   */
  value: T;
  /** Applies the suggestion, or an edited value. Ignored unless a candidate is on screen (rule 1). */
  accept: (value?: T) => void;
  /** Keeps the person's value. Ignored unless a candidate is on screen. */
  dismiss: () => void;
  /**
   * Reverts an accepted suggestion to the value snapshotted at accept time and shows the candidate
   * again (rule 4). Returns the restored value so a controlled host can write it back in the same
   * handler; returns `undefined` when there is nothing to undo.
   */
  undo: () => T | undefined;
  /** Looks again. Ignored while `accepted`, so it can never drop an applied value silently. */
  retry: () => void;
}

const isOpen = (state: SuggestionState) => state === "suggested" || state === "lowConfidence";

/**
 * State for one Suggestion. Host contract:
 * - Pass the live field value as `original`, and render `value` (not `original`) in the field. A
 *   controlled host may render its own state instead, but only when it provably equals `value`
 *   between renders: `accept` and `undo` must write back into that state in the same handler.
 *   `value` is frozen to the accepted value while `accepted`, and the only way out of `accepted`
 *   is `undo`, so a host that lets the person type over an accepted value renders its own state
 *   and settles the acceptance by remounting the Suggestion (and this hook) with a new `key`.
 * - The fetcher runs on mount only. When its inputs change (the person edits the field), call
 *   `retry`; it is ignored while `accepted`, so the person must undo or keep the applied value.
 * - `undo` returns the restored snapshot so a controlled host can write it back immediately.
 * - For an object `T`, keep the identity of `original` stable between renders (state, or `useMemo`
 *   keyed on its fields): it is compared with `Object.is`, so a fresh object on every render would
 *   hide the post-undo snapshot and make `value` follow `original` before the host writes it back.
 */
export function useSuggestion<T>({ fetcher, original, minConfidence }: UseSuggestionOptions<T>): UseSuggestionResult<T> {
  const [state, setStateValue] = useState<SuggestionState>("loading");
  const [suggestion, setSuggestion] = useState<SuggestionCandidate<T> | undefined>(undefined);
  // `previous` is the snapshot of the value on screen when the person accepted (rule 4).
  const [accepted, setAccepted] = useState<{ value: T; previous: T } | null>(null);
  // After undo: the snapshot, plus the `original` the host was passing at that moment. The snapshot
  // wins only while `original` is still that stale value; any new `original` takes over again.
  const [restored, setRestored] = useState<{ value: T; staleOriginal: T } | null>(null);

  // Refs keep the latest inputs without restarting the fetch, and let actions read the state
  // synchronously so a double call in one tick acts once.
  const stateRef = useRef<SuggestionState>("loading");
  const fetcherRef = useRef(fetcher);
  const minConfidenceRef = useRef(minConfidence);
  const controllerRef = useRef<AbortController | null>(null);
  const suggestionRef = useRef<SuggestionCandidate<T> | undefined>(undefined);
  fetcherRef.current = fetcher;
  minConfidenceRef.current = minConfidence;

  // The snapshot only bridges the render(s) before the host writes the restored value back. The
  // moment `original` differs from the stale value it is dropped for good (adjusting state during
  // render, so no commit shows the old snapshot), otherwise the person typing exactly the old
  // accepted value later would snap back to the snapshot.
  const restoredLive = restored !== null && Object.is(original, restored.staleOriginal);
  if (restored !== null && !restoredLive) setRestored(null);

  const value =
    state === "accepted" && accepted ? accepted.value : restored !== null && restoredLive ? restored.value : original;
  const valueRef = useRef(value);
  const originalRef = useRef(original);
  const acceptedRef = useRef(accepted);
  valueRef.current = value;
  originalRef.current = original;

  const setState = useCallback((next: SuggestionState) => {
    stateRef.current = next;
    setStateValue(next);
  }, []);

  const openStateFor = useCallback(
    (candidate: SuggestionCandidate<T>): SuggestionState =>
      candidate.confidence < minConfidenceRef.current ? "lowConfidence" : "suggested",
    [],
  );

  const run = useCallback(() => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    suggestionRef.current = undefined;
    setSuggestion(undefined);
    acceptedRef.current = null;
    setAccepted(null);
    setRestored(null);
    setState("loading");

    fetcherRef.current(controller.signal).then(
      (result) => {
        // An aborted request (unmount or a newer retry) must not touch state.
        if (controller.signal.aborted) return;
        if (!result) {
          setState("none");
          return;
        }
        suggestionRef.current = result;
        setSuggestion(result);
        setState(openStateFor(result));
      },
      () => {
        if (controller.signal.aborted) return;
        setState("error");
      },
    );
  }, [openStateFor, setState]);

  useEffect(() => {
    run();
    return () => controllerRef.current?.abort();
  }, [run]);

  const accept = useCallback(
    (value?: T) => {
      const candidate = suggestionRef.current;
      if (!isOpen(stateRef.current) || !candidate) return;
      // `value === undefined` means "the suggestion as proposed"; an edited value replaces it.
      const next = { value: value === undefined ? candidate.value : value, previous: valueRef.current };
      acceptedRef.current = next;
      setAccepted(next);
      setRestored(null);
      setState("accepted");
    },
    [setState],
  );

  const dismiss = useCallback(() => {
    if (!isOpen(stateRef.current)) return;
    setState("dismissed");
  }, [setState]);

  const undo = useCallback((): T | undefined => {
    const candidate = suggestionRef.current;
    const snapshot = acceptedRef.current;
    if (stateRef.current !== "accepted" || !candidate || !snapshot) return undefined;
    acceptedRef.current = null;
    setAccepted(null);
    setRestored({ value: snapshot.previous, staleOriginal: originalRef.current });
    setState(openStateFor(candidate));
    return snapshot.previous;
  }, [openStateFor, setState]);

  const retry = useCallback(() => {
    if (stateRef.current === "accepted") return;
    run();
  }, [run]);

  return {
    state,
    suggestion,
    value,
    accept,
    dismiss,
    undo,
    retry,
  };
}
