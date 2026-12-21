'use server';

import { adminApi } from '@repo/service/server';
import { ApiCallResult } from '@repo/shared/commonNetwork';

export async function handleDataMigration(id: string): Promise<ApiCallResult> {
  return await adminApi.runDataMigration(id);
}
