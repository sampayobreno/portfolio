import { forwardRef } from "react";
import type { ButtonHTMLAttributes, MouseEvent } from "react";

import type { Density } from "../types";
import "../shared.css";
import "./Button.css";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant: ButtonVariant;
  /** Shows a spinner, sets aria-busy and ignores clicks while work is pending. */
  loading?: boolean;
  density?: Density;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant, loading = false, density, type = "button", className, onClick, children, ...rest },
  ref,
) {
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (loading) {
      // Also stops a submit button from submitting its form while busy.
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      className={["sds-button", className].filter(Boolean).join(" ")}
      data-variant={variant}
      data-density={density}
      data-loading={loading ? "" : undefined}
      aria-busy={loading ? true : undefined}
      onClick={handleClick}
    >
      {loading ? <span className="sds-button__spinner" aria-hidden="true" /> : null}
      <span className="sds-button__label">{children}</span>
    </button>
  );
});
