import service from '@/lib/service';
import { notFound } from 'next/navigation';
import { getReleasedGameVersions } from '@repo/shared/platforms';
import projectInfo from '@/lib/project/projectInfo';
import { BookOpenTextIcon, PencilRulerIcon } from 'lucide-react';
import { LicenseBadge, ProjectLicenseBody, Section } from '@/components/docs/project/ProjectHomepageSections';
import ProjectAttributes from '@/components/docs/project/ProjectAttributes';
import ProjectGallery from '@/components/docs/project/ProjectGallery';
import PageLink from '@/components/docs/PageLink';
import { DEFAULT_WIKI_LICENSE } from '@repo/shared/constants';
import DocsSubpageTitle from '@/components/docs/layout/DocsSubpageTitle';
import { getTranslations } from 'next-intl/server';
import { Metadata } from 'next';
import { ProjectRouteParams } from '@repo/shared/types/routes';
import { renderPlatformDescription, renderSectionBodies } from '@/components/docs/DocsHomepage';
import { getProjectGallery } from '@/lib/project/gallery';
import { DEFAULT_HOMEPAGE } from '@/lib/project/homepage';
import ProjectNavigation from '@/components/docs/project/ProjectNavigation';
import ProjectLinks from '@/components/docs/project/ProjectLinks';
import { HomepageSection } from '@sinytra/wiki-api-types';
import { Fragment, type ReactNode } from 'react';

export async function generateMetadata(props: { params: Promise<ProjectRouteParams> }): Promise<Metadata> {
  const { slug, version, locale } = await props.params;
  const ctx = { id: slug, version, locale };

  const project = await service.project.get(ctx);
  if (!project) {
    return {};
  }

  const platformProject = await service.project.platform(project);
  if (!platformProject) {
    return {};
  }

  return {
    other: {
      docs_source_mod: platformProject.name,
      docs_source_icon: platformProject.icon_url
    }
  };
}

interface PageProps {
  params: Promise<ProjectRouteParams>;
}

export default async function ProjectHomepage(props: PageProps) {
  const params = await props.params;
  const { slug, version, locale } = params;
  const ctx = { id: slug, version, locale };
  const [t, project] = await Promise.all([getTranslations('ProjectHomepage'), service.project.get(ctx)]);
  if (!project) {
    return notFound();
  }

  const [platformProject, customHomepage] = await Promise.all([
    service.project.platform(project),
    service.project.homepage(ctx)
  ]);
  if (!platformProject) {
    return notFound();
  }
  const homepage = customHomepage ?? DEFAULT_HOMEPAGE;

  const [info, platformDescription, gallery, releasedVersions, bodies] = await Promise.all([
    projectInfo.getPlatformProjectInformation(project, platformProject),
    renderPlatformDescription(platformProject),
    homepage.sections.some((s) => s.type === 'gallery') ? getProjectGallery(platformProject) : [],
    getReleasedGameVersions(),
    renderSectionBodies(project, homepage, ctx)
  ]);

  const descriptionPlaceholder = <div className="min-h-16 text-secondary">{t('description.placeholder')}</div>;

  const renderSection = ({ id, type }: HomepageSection): ReactNode => {
    switch (type) {
      case 'description': {
        const description = bodies[id] ?? platformDescription;
        return (
          description !== null && (
            <Section title={t('description.title')}>
              {description === undefined ? descriptionPlaceholder : description}
            </Section>
          )
        );
      }
      case 'gallery':
        return (
          gallery.length > 0 && (
            <Section title={t('gallery.title')}>
              <ProjectGallery images={gallery} />
            </Section>
          )
        );
      case 'navigation':
        return (
          <Section title={t('navigation.title')}>
            <ProjectNavigation project={project} homepage={homepage} params={params} />
          </Section>
        );
      case 'links':
        return (
          <Section
            title={t('links.title')}
            className="grid grid-cols-2 gap-2 sm:grid-cols-[repeat(auto-fill,minmax(10rem,1fr))]"
          >
            <ProjectLinks project={project} platformProject={platformProject} links={homepage.links} />
          </Section>
        );
      case 'custom':
        return bodies[id] && <div className="mb-2">{bodies[id]}</div>;
    }
  };

  return (
    <div className="mx-auto mt-1 mb-5 flex w-full max-w-5xl flex-col gap-6">
      <DocsSubpageTitle
        title={project.name}
        description={homepage.summary ?? platformProject.summary}
        icon_url={platformProject.icon_url}
        local={project.local}
      />

      <div className="mb-2 flex flex-col gap-5">
        <div>
          {t.rich('overview.intro', {
            project: () => <span className="font-medium">{project.name}</span>,
            type: project.type,
            authors: () => (
              <div className="inline-block">
                {info.authors.map((a, idx) => (
                  <div key={a.name} className="inline-block">
                    <PageLink href={a.url} target="_blank">
                      {a.name}
                    </PageLink>
                    {idx != info.authors.length - 1 && <span>,&nbsp;</span>}
                  </div>
                ))}
              </div>
            )
          })}
        </div>

        <ProjectAttributes project={platformProject} releasedVersions={releasedVersions} />
      </div>

      {homepage.sections.map((section) => (
        <Fragment key={section.id}>{renderSection(section)}</Fragment>
      ))}

      <Section title={t('license.title')} className="flex flex-row flex-wrap gap-4">
        <LicenseBadge name={t('license.project')} icon={PencilRulerIcon}>
          <ProjectLicenseBody license={info.licenses?.project} />
        </LicenseBadge>
        <LicenseBadge name={t('license.wiki')} icon={BookOpenTextIcon}>
          <span className="text-center text-base">
            {t.rich('license.default', {
              link: (chunks: ReactNode) => (
                <PageLink href="/about/tos#copyright-policy" className="text-base!" target="_blank">
                  {chunks}
                </PageLink>
              ),
              license: () => (
                <PageLink className="!text-base" href={DEFAULT_WIKI_LICENSE.url} target="_blank">
                  {DEFAULT_WIKI_LICENSE.name}
                </PageLink>
              )
            })}
          </span>
        </LicenseBadge>
      </Section>
    </div>
  );
}
