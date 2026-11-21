/**
 * The seven states of an automatic suggestion. The host owns the state; the component only renders it.
 *
 * - `loading`: looking for a candidate.
 * - `suggested`: a candidate at or above the confidence threshold, waiting for the person.
 * - `lowConfidence`: a candidate below the threshold. Shown with a warning and an extra confirmation.
 * - `accepted`: the person applied it. Undo is offered in place.
 * - `dismissed`: the person kept their own value.
 * - `error`: the lookup failed. Not the same as `none`.
 * - `none`: there is nothing to suggest. A normal state, never an error (rule 5).
 */
export type SuggestionState = "loading" | "suggested" | "lowConfidence" | "accepted" | "dismissed" | "error" | "none";

/**
 * One reason behind a suggestion (rule 2: show why, not only the result).
 * Give `original` and `suggested` to compare them; give only `suggested` for context such as a date.
 */
export interface SuggestionEvidence {
  label: string;
  original?: string;
  suggested?: string;
}

/** A candidate the system proposes. `confidence` is between 0 and 1. */
export interface SuggestionCandidate<T> {
  value: T;
  evidence: SuggestionEvidence[];
  confidence: number;
}

/** What a fetcher resolves to: a candidate, or `null` when there is nothing to suggest. */
export type Result<T> = SuggestionCandidate<T> | null;
