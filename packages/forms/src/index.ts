import { z, ZodError, ZodType } from 'zod';
import { ApiCallResult, ApiErrorResponse } from '@repo/shared/commonNetwork';

export type FormActionResult<T = unknown> = FormResponseSuccess<T> | FormResponseError;

export type FormErrorTranslator = (error: string, data?: unknown) => string;

export interface FormResponse {
  success: boolean;
}

export interface FormResponseSuccess<T> extends FormResponse {
  success: true;
  data: T;
}

export interface FormResponseError extends FormResponse {
  success: false;
  data?: unknown;
  error?: string;
  errors?: Record<string, string[]>;
}

export interface FormRootError {
  message: string;
  details?: string;
}

interface ProjectErrorBody {
  error: string;
  message: string;
}

export function asFormResponse<T = null>(result: ApiCallResult<T>): FormActionResult<T> {
  if (result.success) {
    return { success: true, data: result.data };
  }

  return {
    success: false,
    data: (result as ApiErrorResponse).data,
    error: result.error
  };
}

export function parseFormData<SCHEMA extends ZodType>(
  rawData: unknown,
  schema: SCHEMA
): FormActionResult<z.infer<SCHEMA>> {
  const validated = schema.safeParse(rawData);
  if (!validated.success) {
    return { success: false, errors: flattenFieldErrors(validated.error) };
  }
  return { success: true, data: validated.data };
}

export async function handleDataForm<SCHEMA extends ZodType, T>(
  schema: SCHEMA,
  rawData: unknown,
  action: (data: z.infer<SCHEMA>) => Promise<ApiCallResult<T>>
): Promise<FormActionResult<T>> {
  const validated = parseFormData(rawData, schema);
  if (!validated.success) {
    return validated;
  }

  return asFormResponse(await action(validated.data));
}

export function isProjectErrorBody(data: unknown): data is ProjectErrorBody {
  return (
    typeof data === 'object' &&
    data !== null &&
    typeof (data as Record<string, unknown>).error === 'string' &&
    typeof (data as Record<string, unknown>).message === 'string'
  );
}

export function getFormErrorDetails(data: unknown): string | undefined {
  if (isProjectErrorBody(data)) {
    return data.message;
  }

  if (typeof data === 'object' && data !== null) {
    const details = (data as Record<string, unknown>).details;
    if (typeof details === 'string') {
      return details;
    }
  }

  return undefined;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function flattenFieldErrors(error: ZodError): Record<string, string[]> {
  const flattened: Record<string, string[]> = {};
  const fieldErrors = error.flatten().fieldErrors as Record<string, string[] | undefined>;
  for (const [key, messages] of Object.entries(fieldErrors)) {
    if (messages && messages.length > 0) {
      flattened[key] = messages;
    }
  }
  return flattened;
}
