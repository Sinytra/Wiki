import DocsMarkdownContent from '@/components/docs/body/DocsMarkdownContent';
import TabSwitchedDocsContent from '@/components/docs/tabs/TabSwitchedDocsContent';
import ChangelogList from '@/components/docs/shared/ChangelogList';
import DocsContentTitle from '@/components/docs/layout/DocsContentTitle';
import { RenderedDocsPage } from '@repo/shared/types/service';
import { ProjectData } from '@sinytra/wiki-api-types';
import { ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';
import ImageZoomProvider from '@/components/docs/shared/zoom/ImageZoomProvider';

interface Props {
  project: ProjectData;
  page: RenderedDocsPage;
  rightSidebar?: ReactNode;
  showHistory?: boolean;
  isIndexPage?: boolean;
}

export default async function DocsEntryPage({ project, page, showHistory, isIndexPage, rightSidebar }: Props) {
  const t = await getTranslations('DocsChangelogPage');
  const mainContent = (
    <ImageZoomProvider>
      <DocsMarkdownContent>
        {rightSidebar}
        {page.content.content}
      </DocsMarkdownContent>
    </ImageZoomProvider>
  );

  return (
    <div className="flex min-h-[90vh] flex-col pb-20">
      {(!isIndexPage || page.frontmatter.title != null) && (
        <DocsContentTitle className="" project={project} showHistory={showHistory}>
          {page.frontmatter.title || project.name}
        </DocsContentTitle>
      )}

      {isIndexPage ? (
        mainContent
      ) : (
        <TabSwitchedDocsContent
          main={mainContent}
          history={
            page.frontmatter.history ? <ChangelogList title={t('title')} changelog={page.frontmatter.history} /> : null
          }
        />
      )}
    </div>
  );
}
