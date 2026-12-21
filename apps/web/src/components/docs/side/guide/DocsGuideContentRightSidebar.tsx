import DocsSidebarBase from '@/components/docs/side/DocsSidebarBase';
import service from '@/lib/service';
import ImageWithFallback from '@/components/util/ImageWithFallback';
import { getTranslations } from 'next-intl/server';
import { Frontmatter } from '@sinytra/wiki-api-types';
import { ProjectContext } from '@repo/shared/types/service';
import { ReactNode } from 'react';

interface ContentRightSidebarProps {
  frontmatter: Frontmatter;
  ctx: ProjectContext;
  footer?: ReactNode;
  placement?: ReactNode;
}

export default async function DocsGuideContentRightSidebar({
  frontmatter,
  ctx,
  footer,
  placement
}: ContentRightSidebarProps) {
  const t = await getTranslations('DocsContentRightSidebar');
  const iconUrl = frontmatter.icon != null ? await service.assets.get(frontmatter.icon, ctx) : null;

  return (
    <DocsSidebarBase type="right" title={t('title')} className="shrink-0" placement={placement}>
      <div className="space-y-2 sm:w-56 wide-layout:w-full">
        <div className="mx-auto w-56">
          <div className="m-2 mb-6 rounded-xs border border-tertiary">
            <ImageWithFallback
              src={iconUrl?.src}
              width={128}
              height={128}
              className="docsContentIcon disable-blur m-4 mx-auto"
              alt={!iconUrl ? undefined : iconUrl.id}
            />
          </div>
        </div>

        {frontmatter.title && <h1 className="text-primarys text-center text-lg font-semibold">{frontmatter.title}</h1>}
        {footer}
      </div>
    </DocsSidebarBase>
  );
}
