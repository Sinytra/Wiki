'use server';

import { asFormResponse, type FormActionResult } from '@repo/forms';
import { authApi } from '@repo/service/server';
import authSession from '@/lib/authSession';
import { redirect } from 'next/navigation';

export async function linkModrinthAccount(): Promise<FormActionResult> {
  const result = await authApi.linkModrinthAcount();
  if (result.type == 'redirect') {
    return redirect(result.url);
  }

  return { success: false };
}

export async function unlinkModrinthAccount(): Promise<FormActionResult> {
  const response = await authApi.unlinkModrinthAcount();
  return asFormResponse(response);
}

export async function deleteUserAccount(): Promise<FormActionResult> {
  const response = await authApi.deleteUserAcount();
  if (response.success) {
    await authSession.logout();
  }
  return asFormResponse(response);
}
