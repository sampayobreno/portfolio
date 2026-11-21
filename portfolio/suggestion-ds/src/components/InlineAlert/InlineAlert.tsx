import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";

import { StatusIcon, feedbackToStatus } from "../internal/status";
import type { Density, FeedbackTone } from "../types";
import "../shared.css";
import "./InlineAlert.css";

export interface InlineAlertProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "role"> {
  /** `error` is announced assertively (role="alert"); `info` and `success` politely (role="status"). */
  tone: FeedbackTone;
  title?: ReactNode;
  children: ReactNode;
  density?: Density;
}

export const InlineAlert = forwardRef<HTMLDivElement, InlineAlertProps>(function InlineAlert(
  { tone, title, children, density, className, ...rest },
  ref,
) {
  const status = feedbackToStatus(tone);
  return (
    <div
      {...rest}
      ref={ref}
      role={tone === "error" ? "alert" : "status"}
      className={["sds-alert", "sds-tone", className].filter(Boolean).join(" ")}
      data-tone={status}
      data-density={density}
    >
      <StatusIcon tone={status} />
      <div className="sds-alert__content">
        {title ? <p className="sds-alert__title">{title}</p> : null}
        <div className="sds-alert__body">{children}</div>
      </div>
    </div>
  );
});
