import type { DataTableLabels } from "../components/DataTable/DataTable";
import type { ToastLabels } from "../components/Toast/Toast";
import type { SuggestionLabels } from "../patterns/Suggestion/Suggestion";
import { t } from "./index";
import type { Locale } from "./index";

/**
 * The library components know no language: they take every string as a `labels` prop. These helpers
 * build those props from the catalogs, so a demo or a story passes one object down.
 */

export function suggestionLabels(locale: Locale): SuggestionLabels {
  const text = (key: string) => t(`pattern.${key}`, locale);
  return {
    automatic: text("automatic"),
    loading: text("loading"),
    suggested: text("suggested"),
    lowConfidence: text("lowConfidence"),
    confirmLowConfidence: text("confirmLowConfidence"),
    accepted: text("accepted"),
    dismissed: text("dismissed"),
    error: text("error"),
    none: text("none"),
    evidence: text("evidence"),
    original: text("original"),
    suggestedValue: text("suggestedValue"),
    changed: text("changed"),
    matches: text("matches"),
    confidence: (confidence) => t("pattern.confidence", locale, { percent: Math.round(confidence * 100) }),
    accept: text("accept"),
    edit: text("edit"),
    dismiss: text("dismiss"),
    undo: text("undo"),
    retry: text("retry"),
  };
}

export function toastLabels(locale: Locale): ToastLabels {
  return { undo: t("common.toastUndo", locale), dismiss: t("common.toastDismiss", locale) };
}

/** Only the table strings the demos can show: the sort announcement. The others are for selectable tables. */
export function dataTableLabels(locale: Locale): Partial<DataTableLabels> {
  return {
    sortedBy: (column, direction) => t(direction === "ascending" ? "common.sortedAscending" : "common.sortedDescending", locale, { column }),
  };
}
