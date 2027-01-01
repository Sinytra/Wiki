import { ReactNode } from 'react';
import { NuqsAdapter } from 'nuqs/adapters/next/app';
import LoggedInMarker from '@/components/dashboard/LoggedInMarker';

export default async function LocaleLayout({ children }: { children: ReactNode }) {

  return (
    <div className="page-wrapper-base mx-3 flex min-h-screen flex-col sm:mx-2">
      <LoggedInMarker />
      <div className="flex w-full flex-col items-center px-1">
        <NuqsAdapter>{children}</NuqsAdapter>
      </div>
    </div>
  );
}
