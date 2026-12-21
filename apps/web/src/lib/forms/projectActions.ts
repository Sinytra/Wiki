'use server';

import { addProjectMemberSchema, projectUpdateSchema, removeProjectMemberSchema } from '@repo/shared/schemas';
import { asFormResponse, handleDataForm, type FormActionResult } from '@repo/forms';
import { browseApi, cacheUtil, devProjectApi, projectApi } from '@repo/service/server';
import { ProjectFlag } from '@sinytra/wiki-api-types';

export async function handleDeleteProjectForm(id: string): Promise<FormActionResult> {
  const response = await projectApi.deleteProject(id);
  if (!response.success) {
    return asFormResponse(response);
  }

  browseApi.invalidateBrowseSearch();
  cacheUtil.invalidateDocs(id);
  return { success: true, data: null };
}

export async function handleUpdateProjectSettingsForm(id: string, rawData: unknown): Promise<FormActionResult> {
  browseApi.invalidateBrowseSearch();

  return handleDataForm(projectUpdateSchema, rawData, (data) => devProjectApi.updateProject(id, data));
}

export async function handlePublishProject(id: string): Promise<FormActionResult> {
  const response = await devProjectApi.updateProject(id, {
    visibility: 'public'
  });
  if (!response.success) {
    return asFormResponse(response);
  }

  await devProjectApi.removeProjectFlag(id, 'unpublished');
  browseApi.invalidateBrowseSearch();

  return asFormResponse(response);
}

export async function handleRemoveProjectFlag(id: string, flag: ProjectFlag): Promise<FormActionResult> {
  const response = await devProjectApi.removeProjectFlag(id, flag);
  return asFormResponse(response);
}

export async function handleDeployProject(id: string): Promise<FormActionResult> {
  const response = await devProjectApi.deployProject(id);
  return asFormResponse(response);
}

export async function handleAddProjectMember(id: string, rawData: unknown): Promise<FormActionResult> {
  return handleDataForm(addProjectMemberSchema, rawData, (data) => devProjectApi.addProjectMember(id, data));
}

export async function handleRemoveProjectMember(id: string, rawData: unknown): Promise<FormActionResult> {
  return handleDataForm(removeProjectMemberSchema, rawData, (data) => devProjectApi.removeProjectMember(id, data));
}

export async function handleDeleteDeploymentForm(projectId: string, deploymentId: string): Promise<FormActionResult> {
  const response = await devProjectApi.deleteDeployment(projectId, deploymentId);
  return asFormResponse(response);
}
