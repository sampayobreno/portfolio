import { forwardRef } from "react";
import type { ReactNode, SelectHTMLAttributes } from "react";

import type { Density } from "../types";
import { FieldError, FieldHelp, describedBy, useFieldIds } from "../internal/field";
import "../shared.css";
import "./Select.css";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "children"> {
  label: ReactNode;
  options: SelectOption[];
  help?: ReactNode;
  error?: ReactNode;
  density?: Density;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, options, help, error, density, id: idProp, className, disabled, "aria-describedby": consumerDescribedBy, ...rest },
  ref,
) {
  const { id, helpId, errorId } = useFieldIds(idProp);
  const hasError = Boolean(error);

  return (
    <div className={["sds-field", className].filter(Boolean).join(" ")} data-density={density}>
      <label className="sds-field__label" htmlFor={id}>
        {label}
      </label>
      <div
        className="sds-field__control sds-select__control"
        data-invalid={hasError ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
      >
        <select
          {...rest}
          ref={ref}
          id={id}
          disabled={disabled}
          className="sds-field__input sds-select__input"
          aria-invalid={hasError ? true : undefined}
          aria-describedby={describedBy(consumerDescribedBy, Boolean(help) && helpId, hasError && errorId)}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </select>
        <svg className="sds-select__chevron" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
          <path d="M3.5 6l4.5 4.5L12.5 6" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      {help ? <FieldHelp id={helpId}>{help}</FieldHelp> : null}
      {hasError ? <FieldError id={errorId}>{error}</FieldError> : null}
    </div>
  );
});
