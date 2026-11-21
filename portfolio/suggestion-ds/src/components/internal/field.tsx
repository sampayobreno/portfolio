import { useId } from "react";
import type { ReactNode } from "react";

/** Ids that tie a control to its help and error text. */
export function useFieldIds(idProp?: string) {
  const generated = useId();
  const id = idProp ?? generated;
  return { id, helpId: `${id}-help`, errorId: `${id}-error` };
}

/** Joins the ids that should describe a control, skipping empty values. */
export function describedBy(...ids: Array<string | false | null | undefined>): string | undefined {
  const value = ids.filter(Boolean).join(" ");
  return value === "" ? undefined : value;
}

export function FieldHelp({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="sds-field__help">
      {children}
    </p>
  );
}

/** Error text always carries an icon, so status never relies on colour alone. */
export function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="sds-field__error" data-field-error="">
      <svg className="sds-field__error-icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
        <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M8 4.25v4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="8" cy="11.25" r="0.9" fill="currentColor" />
      </svg>
      <span>{children}</span>
    </p>
  );
}
