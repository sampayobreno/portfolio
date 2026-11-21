import { forwardRef } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";

import type { Density } from "../types";
import { FieldError, FieldHelp, describedBy, useFieldIds } from "../internal/field";
import "../shared.css";
import "./TextField.css";

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "prefix"> {
  label: ReactNode;
  help?: ReactNode;
  error?: ReactNode;
  /** Text or icon shown before the value, inside the field border. */
  prefix?: ReactNode;
  /** Text or icon shown after the value, inside the field border. */
  suffix?: ReactNode;
  density?: Density;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, help, error, prefix, suffix, density, id: idProp, className, disabled, "aria-describedby": consumerDescribedBy, ...rest },
  ref,
) {
  const { id, helpId, errorId } = useFieldIds(idProp);
  const hasError = Boolean(error);
  const prefixId = `${id}-prefix`;
  const suffixId = `${id}-suffix`;

  return (
    <div className={["sds-field", className].filter(Boolean).join(" ")} data-density={density}>
      <label className="sds-field__label" htmlFor={id}>
        {label}
      </label>
      <div className="sds-field__control" data-invalid={hasError ? "" : undefined} data-disabled={disabled ? "" : undefined}>
        {prefix ? (
          <span id={prefixId} className="sds-field__affix">
            {prefix}
          </span>
        ) : null}
        <input
          {...rest}
          ref={ref}
          id={id}
          disabled={disabled}
          className="sds-field__input"
          aria-invalid={hasError ? true : undefined}
          aria-describedby={describedBy(
            consumerDescribedBy,
            Boolean(prefix) && prefixId,
            Boolean(suffix) && suffixId,
            Boolean(help) && helpId,
            hasError && errorId,
          )}
        />
        {suffix ? (
          <span id={suffixId} className="sds-field__affix">
            {suffix}
          </span>
        ) : null}
      </div>
      {help ? <FieldHelp id={helpId}>{help}</FieldHelp> : null}
      {hasError ? <FieldError id={errorId}>{error}</FieldError> : null}
    </div>
  );
});
