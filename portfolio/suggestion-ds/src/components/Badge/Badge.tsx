import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";

import { StatusIcon } from "../internal/status";
import type { StatusTone } from "../types";
import "../shared.css";
import "./Badge.css";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone: StatusTone;
  /** The status in words. A badge always shows text; the tone is reinforced by an icon, never colour alone. */
  children: ReactNode;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge({ tone, className, children, ...rest }, ref) {
  return (
    <span {...rest} ref={ref} className={["sds-badge", "sds-tone", className].filter(Boolean).join(" ")} data-tone={tone}>
      <StatusIcon tone={tone} />
      <span className="sds-badge__label">{children}</span>
    </span>
  );
});
