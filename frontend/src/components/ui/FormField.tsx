import React from 'react';
import clsx from 'clsx';

export interface FormFieldProps {
  /** Visible label text */
  label: string;
  /** Unique id linking label to input — also used for aria-describedby */
  id: string;
  /** Validation error message */
  error?: string;
  /** Helper / hint text shown below the input */
  hint?: string;
  /** Mark the field as required */
  required?: boolean;
  /** The input / select / textarea element */
  children: React.ReactElement;
  /** Additional CSS classes on the wrapper */
  className?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  id,
  error,
  hint,
  required = false,
  children,
  className,
}) => {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  // Build the describedby string from present helpers
  const describedBy = [error ? errorId : null, hint ? hintId : null]
    .filter(Boolean)
    .join(' ') || undefined;

  // Clone the child input to inject accessibility attributes
  const enhancedChild = React.cloneElement(children, {
    id,
    'aria-invalid': error ? 'true' : undefined,
    'aria-required': required || undefined,
    'aria-describedby': describedBy,
  });

  return (
    <div className={clsx('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-foreground-muted">
        {label}
        {required && (
          <span className="text-danger ml-0.5" aria-hidden="true">
            *
          </span>
        )}
      </label>

      {enhancedChild}

      {error && (
        <p id={errorId} role="alert" className="text-danger text-sm">
          {error}
        </p>
      )}

      {hint && !error && (
        <p id={hintId} className="text-foreground-muted text-xs">
          {hint}
        </p>
      )}
    </div>
  );
};
