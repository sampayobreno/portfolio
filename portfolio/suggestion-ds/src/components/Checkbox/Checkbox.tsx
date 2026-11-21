import { forwardRef, useCallback, useEffect, useRef } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";

import type { Density } from "../types";
import { FieldError, FieldHelp, describedBy, useFieldIds } from "../internal/field";
import "../shared.css";
import "../internal/choice.css";
import "./Checkbox.css";

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: ReactNode;
  /** Partially selected (for example a "select all" with some rows chosen). */
  indeterminate?: boolean;
  help?: ReactNode;
  error?: ReactNode;
  density?: Density;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, indeterminate = false, help, error, density, id: idProp, className, "aria-describedby": consumerDescribedBy, ...rest },
  forwardedRef,
) {
  const { id, helpId, errorId } = useFieldIds(idProp);
  const hasError = Boolean(error);
  const innerRef = useRef<HTMLInputElement | null>(null);

  const setRef = useCallback(
    (node: HTMLInputElement | null) => {
      innerRef.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    },
    [forwardedRef],
  );

  // `indeterminate` only exists as a DOM property, not an HTML attribute.
  useEffect(() => {
    if (innerRef.current) innerRef.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <div className={["sds-choice", className].filter(Boolean).join(" ")} data-density={density}>
      <label className="sds-choice__row" htmlFor={id} data-invalid={hasError ? "" : undefined} data-disabled={rest.disabled ? "" : undefined}>
        <span className="sds-choice__control">
          <input
            {...rest}
            ref={setRef}
            id={id}
            type="checkbox"
            className="sds-choice__input"
            aria-checked={indeterminate ? "mixed" : undefined}
            aria-invalid={hasError ? true : undefined}
            aria-describedby={describedBy(consumerDescribedBy, Boolean(help) && helpId, hasError && errorId)}
          />
          <span className="sds-choice__box sds-checkbox__box" aria-hidden="true">
            <svg viewBox="0 0 16 16" width="16" height="16" focusable="false">
              <path className="sds-checkbox__check" d="M3.5 8.5l3 3 6-6.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path className="sds-checkbox__dash" d="M4 8h8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </span>
        </span>
        <span className="sds-choice__label">{label}</span>
      </label>
      {help ? (
        <div className="sds-choice__message">
          <FieldHelp id={helpId}>{help}</FieldHelp>
        </div>
      ) : null}
      {hasError ? (
        <div className="sds-choice__message">
          <FieldError id={errorId}>{error}</FieldError>
        </div>
      ) : null}
    </div>
  );
});
