/** What ties a control to its label and its message. */
export interface FieldAria {
  id: string;
  'aria-invalid': boolean;
  'aria-describedby'?: string;
}

/** Label, control and the message under it, in the design's `.field`. */
export function FieldRow({
  id,
  label,
  required = false,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: (aria: FieldAria) => React.ReactNode;
}) {
  const note = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className="field">
      <label htmlFor={id}>
        {label} {required && <span className="required">*</span>}
      </label>
      {children({
        id,
        'aria-invalid': Boolean(error),
        ...(note ? { 'aria-describedby': note } : {}),
      })}
      {error ? (
        <div className="field-error" id={`${id}-error`}>{error}</div>
      ) : (
        hint && <div className="help" id={`${id}-hint`}>{hint}</div>
      )}
    </div>
  );
}
