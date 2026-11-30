import React, { useId } from 'react';

export interface FormFieldProps {
  id: string;
  label: React.ReactNode;
  help?: React.ReactNode;
  error?: React.ReactNode;
  required?: boolean;
  children: React.ReactElement<{
    id?: string;
    required?: boolean;
    'aria-describedby'?: string;
    'aria-invalid'?: boolean | 'false' | 'true';
    'aria-required'?: boolean | 'false' | 'true';
  }>;
  className?: string;
}

export function FormField({
  id,
  label,
  help,
  error,
  required = false,
  children,
  className = '',
}: FormFieldProps) {
  const generatedId = useId();
  const helpId = `${id || generatedId}-help`;
  const errorId = `${id || generatedId}-error`;
  const describedBy = [
    ...(children.props['aria-describedby']?.split(/\s+/) ?? []),
    ...(help ? [helpId] : []),
    ...(error ? [errorId] : []),
  ];
  const uniqueDescriptionIds = [...new Set(describedBy)].filter(Boolean).join(' ') || undefined;
  const control = React.cloneElement(children, {
    id,
    required: required || children.props.required,
    'aria-required': required || children.props.required || children.props['aria-required'] || undefined,
    'aria-describedby': uniqueDescriptionIds,
    'aria-invalid': error ? true : children.props['aria-invalid'],
  });

  return (
    <div className={`form-field ${className}`}>
      <label htmlFor={id} className="block text-sm font-medium text-text">
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      <div className="mt-2">{control}</div>
      {help && <p id={helpId} className="mt-1 text-xs text-text-muted">{help}</p>}
      {error && <p id={errorId} className="mt-1 text-xs text-danger">{error}</p>}
    </div>
  );
}
