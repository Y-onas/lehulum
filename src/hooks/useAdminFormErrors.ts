import { useCallback, useState } from 'react';
import { toast } from 'sonner';
import {
  ApiValidationError,
  formatApiError,
  mapValidationDetailsToFields,
} from '@/lib/api-errors';

export function useAdminFormErrors() {
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const clearFieldError = useCallback((field: string) => {
    setFieldErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }, []);

  const clearAllErrors = useCallback(() => {
    setFieldErrors({});
  }, []);

  const setErrors = useCallback((errors: Record<string, string>) => {
    setFieldErrors(errors);
  }, []);

  const getError = useCallback((field: string) => fieldErrors[field], [fieldErrors]);

  const hasErrors = Object.keys(fieldErrors).length > 0;

  const validateFields = useCallback(
    (checks: Array<{ field: string; message: string; valid: boolean }>) => {
      const errors: Record<string, string> = {};
      for (const check of checks) {
        if (!check.valid) errors[check.field] = check.message;
      }
      setFieldErrors(errors);
      return Object.keys(errors).length === 0;
    },
    []
  );

  const applyApiError = useCallback((error: unknown) => {
    if (error instanceof ApiValidationError && error.details.length > 0) {
      setFieldErrors(mapValidationDetailsToFields(error.details));
    }
  }, []);

  const reportSaveError = useCallback(
    (error: unknown, fallbackMessage = 'Failed to save. Please review the form and try again.') => {
      applyApiError(error);
      const message = formatApiError(error);
      toast.error(message || fallbackMessage);
    },
    [applyApiError]
  );

  return {
    fieldErrors,
    hasErrors,
    setFieldErrors,
    setErrors,
    getError,
    clearFieldError,
    clearAllErrors,
    validateFields,
    applyApiError,
    reportSaveError,
  };
}
