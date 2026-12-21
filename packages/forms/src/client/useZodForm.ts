'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { DefaultValues, FieldPath, Resolver, UseFormReturn, useForm } from 'react-hook-form';
import { useCallback, useState } from 'react';
import { z, ZodObject } from 'zod';
import { FormActionResult, FormRootError, getFormErrorDetails } from '../index';
import { useFormErrorTranslator } from './errors';

export interface UseZodFormOptions<Schema extends ZodObject, T = unknown> {
  schema: Schema;
  action: (data: z.infer<Schema>) => Promise<FormActionResult<T>>;
  defaultValues?: DefaultValues<z.infer<Schema>>;
  onSuccess?: (data: T) => void;
  onError?: (result: FormActionResult<T>) => void;
}

export interface UseZodFormResult<Schema extends ZodObject, T = unknown> {
  form: UseFormReturn<z.infer<Schema>>;
  action: () => void;
  onSubmit: ReturnType<UseFormReturn<z.infer<Schema>>['handleSubmit']>;
  rootError: FormRootError | null;
  reset: () => void;
  onSuccess?: (data: T) => void;
}

export function useZodForm<Schema extends ZodObject, T = unknown>({
  schema,
  action: submitAction,
  defaultValues,
  onSuccess,
  onError
}: UseZodFormOptions<Schema, T>): UseZodFormResult<Schema, T> {
  type Values = z.infer<Schema>;
  const translateError = useFormErrorTranslator();
  const [rootError, setRootError] = useState<FormRootError | null>(null);
  const form = useForm<Values>({
    resolver: zodResolver(schema) as unknown as Resolver<Values>,
    defaultValues: defaultValues as DefaultValues<Values>
  });

  const onSubmit = form.handleSubmit(async (data) => {
    setRootError(null);
    const result = await submitAction(data);

    if (result.success) {
      onSuccess?.(result.data);
      return;
    }

    onError?.(result);

    if (result.error) {
      const error: FormRootError = {
        message: translateError(result.error, result.data),
        details: getFormErrorDetails(result.data)
      };
      setRootError(error);
      form.setError('root', { type: 'custom', message: error.message });
    }

    if (result.errors) {
      for (const [key, messages] of Object.entries(result.errors)) {
        const message = messages?.[0];
        if (message) {
          form.setError(key as FieldPath<Values>, { type: 'custom', message: translateError(message) });
        }
      }
    }
  });

  const reset = useCallback(() => {
    setRootError(null);
    form.reset();
  }, [form]);

  return {
    form,
    action: onSubmit as unknown as () => void,
    onSubmit,
    rootError,
    reset
  };
}
