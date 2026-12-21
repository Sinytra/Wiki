'use client';

import { useState, useTransition } from 'react';
import { FormActionResult, FormRootError, getFormErrorDetails } from '../index';
import { useFormErrorTranslator } from './errors';

export interface UseActionOptions<T = unknown> {
  onSuccess?: (data: T) => void;
  onError?: (result: FormActionResult<T>) => void;
}

export interface UseActionResult {
  execute: () => void;
  pending: boolean;
  error: FormRootError | null;
}

export function useAction<T = unknown>(
  action: () => Promise<FormActionResult<T>>,
  { onSuccess, onError }: UseActionOptions<T> = {}
): UseActionResult {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<FormRootError | null>(null);
  const translateError = useFormErrorTranslator();

  const execute = () => {
    setError(null);
    startTransition(async () => {
      const result = await action();

      if (result.success) {
        onSuccess?.(result.data);
        return;
      }

      onError?.(result);
      if (result.error) {
        setError({
          message: translateError(result.error, result.data),
          details: getFormErrorDetails(result.data)
        });
      }
    });
  };

  return { execute, pending, error };
}
