import { t } from "../i18n";
import type { Result } from "../patterns/Suggestion/types";

/**
 * SIMULATED LOOKUP. There is no server and no model behind the demos: results are computed from the
 * example JSON in `./data`, after a fixed delay. The same input always gives the same output.
 */
/** The English text of the notice. The screens show it translated, through `t("demo.simulationNote", locale)`. */
export const SIMULATION_NOTICE = t("demo.simulationNote", "en");

/** Fixed, so the loading state is visible and the demos are repeatable. Tests pass `latencyMs: 0`. */
export const DEFAULT_LATENCY_MS = 600;

/** Ways to force a state from a story or a test: `error` rejects, `none` resolves to nothing. */
export type ForcedOutcome = "error" | "none";

export interface SimulationOptions {
  latencyMs?: number;
  force?: ForcedOutcome;
}

/** Resolves `compute()` after `latencyMs`, or rejects / returns `null` when an outcome is forced. Honours `signal`. */
export function simulate<T>(compute: () => Result<T>, { latencyMs = DEFAULT_LATENCY_MS, force }: SimulationOptions, signal: AbortSignal): Promise<Result<T>> {
  return new Promise<Result<T>>((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      if (force === "error") reject(new Error("Simulated lookup failure"));
      else resolve(force === "none" ? null : compute());
    }, latencyMs);
    function onAbort() {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    }
    signal.addEventListener("abort", onAbort, { once: true });
  });
}
