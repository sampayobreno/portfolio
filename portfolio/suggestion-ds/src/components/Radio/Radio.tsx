import { forwardRef } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";

import type { Density } from "../types";
import { FieldError, FieldHelp, describedBy, useFieldIds } from "../internal/field";
import "../shared.css";
import "../internal/choice.css";
import "./Radio.css";

export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: ReactNode;
  help?: ReactNode;
  error?: ReactNode;
  density?: Density;
}

/** A single radio. Group radios by giving them the same `name`. */
export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(
  { label, help, error, density, id: idProp, className, "aria-describedby": consumerDescribedBy, ...rest },
  ref,
) {
  const { id, helpId, errorId } = useFieldIds(idProp);
  const hasError = Boolean(error);

  return (
    <div className={["sds-choice", className].filter(Boolean).join(" ")} data-density={density}>
      <label className="sds-choice__row" htmlFor={id} data-invalid={hasError ? "" : undefined} data-disabled={rest.disabled ? "" : undefined}>
        <span className="sds-choice__control">
          <input
            {...rest}
            ref={ref}
            id={id}
            type="radio"
            className="sds-choice__input"
            aria-invalid={hasError ? true : undefined}
            aria-describedby={describedBy(consumerDescribedBy, Boolean(help) && helpId, hasError && errorId)}
          />
          <span className="sds-choice__box sds-radio__box" aria-hidden="true">
            <span className="sds-radio__dot" />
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
