import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbSeparator } from '@repo/ui/components/breadcrumb';
import { SidebarTrigger } from '@repo/ui/components/sidebar';
import type { ReactNode } from 'react';

export default function DevBreadcrumb({ home, children }: { home: ReactNode; children?: ReactNode }) {
  return (
    <Breadcrumb className="mt-1 mb-4 sm:mt-0">
      <BreadcrumbList>
        <SidebarTrigger className="mr-1 -ml-1 text-primary sm:hidden" />
        <BreadcrumbItem>{home}</BreadcrumbItem>
        <BreadcrumbSeparator />
        {children}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
