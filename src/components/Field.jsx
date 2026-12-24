import { useId } from "react";

export function Field({ label, hint, error, as: Control = "input", children, ...props }) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  const control = (
    <Control id={id} aria-invalid={error ? true : undefined} aria-describedby={describedBy} {...props}>
      {children}
    </Control>
  );

  return (
    <div className={`field ${error ? "has-error" : ""}`}>
      <label htmlFor={id}>{label}</label>
      {hint ? (
        <p className="field-hint" id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
      {control}
      {error ? (
        <p className="field-error" id={`${id}-error`}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Moves focus to the first field marked invalid, once React has rendered the errors. */
export function focusFirstError(form) {
  window.requestAnimationFrame(() => form?.querySelector('[aria-invalid="true"]')?.focus());
}
