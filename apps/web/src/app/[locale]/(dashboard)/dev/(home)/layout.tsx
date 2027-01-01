import { DeveloperSidebar } from '@/components/dashboard/dev/navigation/DeveloperSidebar';
import { SidebarInset, SidebarProvider } from '@repo/ui/components/sidebar';
import authSession from '@/lib/authSession';
import ClientLocaleProvider from '@repo/ui/util/ClientLocaleProvider';
import { handleApiCall } from '@/lib/apiCall';
import { devProjectApi } from '@repo/service/server';
import type { FormActionResult } from '@repo/forms';
import type { ReactNode } from 'react';

export const dynamic = 'force-dynamic';

export default async function DevLayout({ children }: { children?: ReactNode }) {

  const response = handleApiCall(await devProjectApi.getProjects());

  return (
    <div className="mx-auto w-full sm:max-w-[92rem]">
      <SidebarProvider className="min-h-0">
        <ClientLocaleProvider
          keys={['DeveloperSidebar', 'DevSidebarContextSwitcher', 'DevSidebarUser', 'FormActions', 'ProjectError']}
        >
          <DeveloperSidebar
            profile={response.profile}
            logoutAction={async (): Promise<FormActionResult> => {
              'use server';
              await authSession.logout();
              return { success: true, data: null };
            }}
          />
        </ClientLocaleProvider>
        <SidebarInset className="mx-auto my-4 min-h-0 w-full px-1 sm:px-4">{children}</SidebarInset>
      </SidebarProvider>
    </div>
  );
}
