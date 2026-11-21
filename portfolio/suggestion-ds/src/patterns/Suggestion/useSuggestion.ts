import { useCallback, useEffect, useRef, useState } from "react";

import type { Result, SuggestionCandidate, SuggestionState } from "./types";

export interface UseSuggestionOptions<T> {
  /** Looks for a candidate. Must honour `signal`: it is aborted on unmount and on retry. */
  fetcher: (signal: AbortSignal) => Promise<Result<T>>;
  /** The person's own value. `undo` restores this exact value. */
  original: T;
  /** Candidates below this confidence (0..1) become `lowConfidence` instead of `suggested`. */
  minConfidence: number;
}

export interface UseSuggestionResult<T> {
  state: SuggestionState;
  suggestion: SuggestionCandidate<T> | undefined;
  /** The value to use: the accepted value while `accepted`, otherwise `original`. */
  value: T;
  /** Applies the suggestion, or an edited value. Ignored unless a candidate is on screen (rule 1). */
  accept: (value?: T) => void;
  /** Keeps the person's value. Ignored unless a candidate is on screen. */
  dismiss: () => void;
  /** Reverts an accepted suggestion to `original` and shows the candidate again (rule 4). */
  undo: () => void;
  /** Looks again. Ignored while `accepted`, so it can never drop an applied value silently. */
  retry: () => void;
}

const isOpen = (state: SuggestionState) => state === "suggested" || state === "lowConfidence";

export function useSuggestion<T>({ fetcher, original, minConfidence }: UseSuggestionOptions<T>): UseSuggestionResult<T> {
  const [state, setStateValue] = useState<SuggestionState>("loading");
  const [suggestion, setSuggestion] = useState<SuggestionCandidate<T> | undefined>(undefined);
  const [accepted, setAccepted] = useState<{ value: T } | null>(null);

  // Refs keep the latest inputs without restarting the fetch, and let actions read the state
  // synchronously so a double call in one tick acts once.
  const stateRef = useRef<SuggestionState>("loading");
  const fetcherRef = useRef(fetcher);
  const minConfidenceRef = useRef(minConfidence);
  const controllerRef = useRef<AbortController | null>(null);
  const suggestionRef = useRef<SuggestionCandidate<T> | undefined>(undefined);
  fetcherRef.current = fetcher;
  minConfidenceRef.current = minConfidence;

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
    setAccepted(null);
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
      setAccepted({ value: value === undefined ? candidate.value : value });
      setState("accepted");
    },
    [setState],
  );

  const dismiss = useCallback(() => {
    if (!isOpen(stateRef.current)) return;
    setState("dismissed");
  }, [setState]);

  const undo = useCallback(() => {
    const candidate = suggestionRef.current;
    if (stateRef.current !== "accepted" || !candidate) return;
    setAccepted(null);
    setState(openStateFor(candidate));
  }, [openStateFor, setState]);

  const retry = useCallback(() => {
    if (stateRef.current === "accepted") return;
    run();
  }, [run]);

  return {
    state,
    suggestion,
    value: state === "accepted" && accepted ? accepted.value : original,
    accept,
    dismiss,
    undo,
    retry,
  };
}
