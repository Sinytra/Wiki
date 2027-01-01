import DocsGuideFileTreeSidebar from '@/components/docs/side/guide/DocsGuideFileTreeSidebar';
import { FileTree } from '@repo/shared/types/service';
import { ProjectData } from '@sinytra/wiki-api-types';
import { cn } from '@repo/ui/lib/utils';
import DocsGuideFloatingNav from '@/components/docs/layout/DocsGuideFloatingNav';
import FooterPlacements from '@/components/util/placement/FooterPlacements';
import type { ReactNode } from 'react';

interface Props {
  title: string;
  project: ProjectData;
  version: string;
  locale: string;
  tree: FileTree;
  children: ReactNode;

  rightSidebar?: ReactNode;
  footer: ReactNode;
}

export default function DocsInnerLayoutClient({ project, version, rightSidebar, footer, tree, children }: Props) {
  return (
    <>
      {/* Main Content Area */}
      <div className="flex w-full max-w-[1700px] flex-1 flex-row justify-between wide-layout:gap-4">
        {/* Left Sidebar */}
        <DocsGuideFileTreeSidebar slug={project.id} version={version} tree={tree} />

        {/* Main Content */}
        <main
          className={cn(
            'mx-4 mt-4 min-h-[86vh] flex-1 grow-9999 overflow-auto pb-6 lg:mx-6 wide-layout:mx-0',
            'sm:mt-0 sm:min-h-auto sm:max-w-5xl sm:pt-4'
          )}
        >
          {children}
        </main>

        {/* Right Sidebar */}
        {rightSidebar}

        <div aria-hidden className="max-w-80 flex-1 wide-layout:hidden" />
      </div>

      {/* Footer */}
      {footer}

      <FooterPlacements />

      <DocsGuideFloatingNav />
    </>
  );
}
