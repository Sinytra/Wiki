import { redirect } from 'next/navigation';
import { handleApiCall } from '@/lib/apiCall';
import { authApi } from '@repo/service/server';
import { UserProfile } from '@sinytra/wiki-api-types';

export async function assertUserIsAdmin(): Promise<UserProfile | null> {
  const profile = handleApiCall(await authApi.getUserProfile());
  if (profile.role !== 'admin') {
    redirect('/');
  }
  return profile;
}
