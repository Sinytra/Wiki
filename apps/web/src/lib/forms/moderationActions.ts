'use server';

import { projectReportSchema, ruleProjectReportSchema } from '@repo/shared/schemas';
import { asFormResponse, handleDataForm, type FormActionResult } from '@repo/forms';
import { authApi, moderationApi } from '@repo/service/server';

export async function handleReportProjectForm(rawData: unknown): Promise<FormActionResult> {
  const response = await authApi.getUserProfile();
  if (!response.success) {
    return asFormResponse(response);
  }
  return handleDataForm(projectReportSchema, rawData, moderationApi.submitProjectReport);
}

export async function handleRuleProjectReport(id: string, rawData: unknown): Promise<FormActionResult> {
  const response = await authApi.getUserProfile();
  if (!response.success) {
    return asFormResponse(response);
  }
  return handleDataForm(ruleProjectReportSchema, rawData, (data) => moderationApi.ruleProjectReport(id, data));
}
