import { humanizeValidationPath } from '@/lib/api-errors';

type FormErrorSummaryProps = {
  errors: Record<string, string>;
  title?: string;
  className?: string;
};

export default function FormErrorSummary({
  errors,
  title = 'Please fix the following before saving:',
  className,
}: FormErrorSummaryProps) {
  const entries = Object.entries(errors);
  if (entries.length === 0) return null;

  return (
    <div
      className={`rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800${className ? ` ${className}` : ''}`}
      role="alert"
    >
      <p className="font-medium mb-1.5">{title}</p>
      <ul className="list-disc pl-5 space-y-0.5 text-[13px]">
        {entries.map(([path, message]) => (
          <li key={path}>
            <span className="font-medium">{humanizeValidationPath(path)}:</span> {message}
          </li>
        ))}
      </ul>
    </div>
  );
}
