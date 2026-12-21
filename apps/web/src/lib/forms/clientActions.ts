'use client';

import { z } from 'zod';
import { projectUpdateSourceSchema, projectRegisterSchema, updateGameDataSchema } from '@repo/shared/schemas';
import { adminApiClient, projectApiClient } from '@repo/service/client';
import { asFormResponse, isRecord, type FormActionResult } from '@repo/forms';
import { ProjectCreatedResponse, MessageResponse } from '@sinytra/wiki-api-types';
import type { ApiCallResult } from '@repo/shared/commonNetwork';

export type ProjectFormActionResult<T = unknown> = FormActionResult<T> & {
  can_verify_mr?: boolean;
};

function getCanVerifyMr<T>(response: ApiCallResult<T>): boolean | undefined {
  if (response.success || response.type !== 'known_error') {
    return undefined;
  }

  const data = response.data;
  if (isRecord(data) && typeof data.can_verify_mr === 'boolean') {
    return data.can_verify_mr;
  }

  return undefined;
}

async function handleRegisterProjectFormClient(
  data: z.infer<typeof projectRegisterSchema>
): Promise<ProjectFormActionResult<ProjectCreatedResponse>> {
  const response = await projectApiClient.registerProject(data);
  const canVerifyMr = getCanVerifyMr(response);

  return {
    ...asFormResponse(response),
    ...(canVerifyMr !== undefined ? { can_verify_mr: canVerifyMr } : {})
  };
}

async function handleEditProjectFormClient(
  data: z.infer<typeof projectUpdateSourceSchema>
): Promise<ProjectFormActionResult<MessageResponse>> {
  const response = await projectApiClient.updateProject(data);
  const canVerifyMr = getCanVerifyMr(response);

  return {
    ...asFormResponse(response),
    ...(canVerifyMr !== undefined ? { can_verify_mr: canVerifyMr } : {})
  };
}

async function handleUpdateGameDataFormClient(data: z.infer<typeof updateGameDataSchema>): Promise<FormActionResult> {
  const response = await adminApiClient.updateGameData(data);
  return asFormResponse(response);
}

export default {
  handleRegisterProjectFormClient,
  handleEditProjectFormClient,
  handleUpdateGameDataFormClient
};
