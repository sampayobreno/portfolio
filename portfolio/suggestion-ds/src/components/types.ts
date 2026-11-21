/** Density scope for a component. Omit it to inherit from the nearest `data-density` ancestor. */
export type Density = "compact" | "comfortable";

/** Status tones. Every tone has its own icon shape, so status never relies on colour alone. */
export type StatusTone = "neutral" | "info" | "warning" | "danger" | "success";

/** Tones for messages shown to the person (InlineAlert, Toast). `error` maps to the `danger` tokens. */
export type FeedbackTone = "info" | "success" | "error";
