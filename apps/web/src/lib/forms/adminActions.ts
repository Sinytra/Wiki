'use server';

import { createAccessKeySchema, revalidateCacheSchema } from '@repo/shared/schemas';
import { asFormResponse, handleDataForm, parseFormData, type FormActionResult } from '@repo/forms';
import { adminApi } from '@repo/service/server';
import { ApiCallResult } from '@repo/shared/commonNetwork';
import { CreateAccessKeyResponse } from '@sinytra/wiki-api-types';
import { revalidateTag } from 'next/cache';

export async function handleCreateAccessKeyForm(rawData: unknown): Promise<FormActionResult<CreateAccessKeyResponse>> {
  return handleDataForm(createAccessKeySchema, rawData, adminApi.createAccessKey);
}

export async function handleDeleteAccessKeyForm(id: number): Promise<FormActionResult> {
  const response = await adminApi.deleteAccessKey(id);
  return asFormResponse(response);
}

export async function handleRevalidateCacheTag(rawData: unknown): Promise<FormActionResult> {
  const validated = parseFormData(rawData, revalidateCacheSchema);
  if (!validated.success) {
    return validated;
  }

  revalidateTag(validated.data.tag, { expire: 0 });
  return { success: true, data: null };
}

export async function handleDataMigration(id: string): Promise<ApiCallResult> {
  return await adminApi.runDataMigration(id);
}
