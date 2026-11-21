import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";

import type { Density } from "../types";
import "../shared.css";
import "./EmptyState.css";

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  title: ReactNode;
  description?: ReactNode;
  /** The next step, usually a Button. */
  action?: ReactNode;
  density?: Density;
}

export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(function EmptyState(
  { title, description, action, density, className, ...rest },
  ref,
) {
  return (
    <div {...rest} ref={ref} className={["sds-empty-state", className].filter(Boolean).join(" ")} data-density={density}>
      <svg className="sds-empty-state__icon" viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" focusable="false">
        <rect x="6" y="10" width="36" height="28" rx="4" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3" />
        <path d="M6 28h10l2 4h12l2-4h10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      </svg>
      <p className="sds-empty-state__title">{title}</p>
      {description ? <p className="sds-empty-state__description">{description}</p> : null}
      {action ? <div className="sds-empty-state__action">{action}</div> : null}
    </div>
  );
});
