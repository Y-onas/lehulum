import type { ReactNode } from 'react';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

type FormFieldProps = {
  label: string;
  htmlFor?: string;
  required?: boolean;
  optional?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
};

export function FormField({
  label,
  htmlFor,
  required = false,
  optional,
  hint,
  error,
  children,
  className,
}: FormFieldProps) {
  const showOptional = optional ?? !required;

  return (
    <div className={className}>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mb-1">
        <Label htmlFor={htmlFor}>{label}</Label>
        {required && (
          <span className="text-[10px] font-semibold uppercase tracking-wide text-red-600">
            Required
          </span>
        )}
        {showOptional && !required && (
          <span className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">
            Optional
          </span>
        )}
      </div>
      {hint && <p className="text-xs text-gray-500 mb-1.5">{hint}</p>}
      {children}
      {error && (
        <p className="mt-1.5 text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function fieldInputClass(hasError?: boolean, className?: string) {
  return cn(hasError && 'border-red-400 focus:border-red-400 focus:ring-red-200', className);
}

export default FormField;
