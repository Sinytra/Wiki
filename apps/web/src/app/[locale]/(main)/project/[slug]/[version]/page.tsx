import service from '@/lib/service';
import { notFound } from 'next/navigation';
import platforms from '@repo/shared/platforms';
import projectInfo from '@/lib/project/projectInfo';
import {
  BookMarkedIcon,
  BookOpenIcon,
  BookOpenTextIcon,
  BoxIcon,
  CodeIcon,
  LinkIcon,
  MapIcon,
  PencilRulerIcon,
  ScaleIcon,
  TagIcon
} from 'lucide-react';
import ExpandableDescription from '@/components/docs/layout/ExpandableDescription';
import {
  AvailableVersions,
  ExternalLink,
  LicenseBadge,
  ProjectLicenseBody,
  ProjectTags,
  Section,
  SubpageLink
} from '@/components/docs/project/ProjectHomepageSections';
import CurseForgeColorIcon from '@repo/ui/icons/CurseForgeColorIcon';
import ModrinthIcon from '@repo/ui/icons/ModrinthIcon';
import GitHubIcon from '@repo/ui/icons/GitHubIcon';
import PageLink from '@/components/docs/PageLink';
import DiscordIcon from '@repo/ui/icons/DiscordIcon';
import { DEFAULT_WIKI_LICENSE } from '@repo/shared/constants';
import DocsSubpageTitle from '@/components/docs/layout/DocsSubpageTitle';
import { getTranslations } from 'next-intl/server';
import { Metadata } from 'next';
import { ProjectRouteParams } from '@repo/shared/types/routes';
import DocsHomepage from '@/components/docs/DocsHomepage';
import type { ReactNode } from 'react';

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
  const { slug, version, locale } = await props.params;
  const ctx = { id: slug, version, locale };
  const [t, project] = await Promise.all([getTranslations('ProjectHomepage'), service.project.get(ctx)]);
  if (!project) {
    return notFound();
  }

  const platformProject = await service.project.platform(project);
  if (!platformProject) {
    return notFound();
  }

  const info = await projectInfo.getPlatformProjectInformation(project, platformProject);

  const descriptionPlaceholder = <div className="min-h-16 text-secondary">{t('description.placeholder')}</div>;

  return (
    <div className="mx-auto mt-1 mb-5 flex w-full max-w-5xl flex-col gap-6">
      <DocsSubpageTitle
        title={project.name}
        description={platformProject.summary}
        icon_url={platformProject.icon_url}
        local={project.local}
      />

      <div className="flex flex-col gap-4">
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

        {/*TODO Expand*/}
        <div>
          {t.rich('overview.availability', {
            versions: () => <AvailableVersions versions={platformProject.game_versions} />,
            latest: () => <span className="font-medium">{info.latest_version}</span>,
            first: () => <span className="font-medium">{platformProject.game_versions[0]}</span>
          })}
        </div>

        <div className="flex flex-row gap-2 text-sm text-secondary">
          <span>
            <TagIcon className="mr-2 inline-block h-4 w-4" />
            {t('overview.tags')}
          </span>
          <ProjectTags project={platformProject} />
        </div>
      </div>

      {platformProject.description.length > 0 && (
        <Section title={t('description.title')} icon={BookOpenIcon}>
          <DocsHomepage
            project={project}
            platformProject={platformProject}
            ctx={ctx}
            placeholder={descriptionPlaceholder}
            errorPlaceholder={descriptionPlaceholder}
            wrapper={(content) => <ExpandableDescription>{content}</ExpandableDescription>}
          />
        </Section>
      )}

      <Section title={t('navigation.title')} icon={MapIcon} className="flex flex-row flex-wrap gap-4">
        <SubpageLink
          title={t('navigation.docs.title')}
          icon={BookMarkedIcon}
          desc={t('navigation.docs.desc', { pages: project.info.page_count })}
          href="docs"
        />
        {project.info.content_count > 0 && (
          <SubpageLink
            title={t('navigation.content.title')}
            icon={BoxIcon}
            desc={t('navigation.content.desc', {
              items: project.info.content_count
            })}
            href="content"
          />
        )}
        {/*<SubpageLink title="Developer information" icon={HammerIcon} desc="Maven and in-game IDs" href="../devs"/>*/}
      </Section>

      <Section title={t('links.title')} icon={LinkIcon} className="flex flex-row flex-wrap gap-2">
        {project.platforms.curseforge && (
          <ExternalLink
            text="CurseForge"
            icon={CurseForgeColorIcon}
            href={platforms.getProjectURL('curseforge', project.platforms.curseforge, project.type)}
            className="border-brand-curseforge/40 from-primary to-brand-curseforge/20"
          />
        )}
        {project.platforms.modrinth && (
          <ExternalLink
            text="Modrinth"
            icon={ModrinthIcon}
            href={platforms.getProjectURL('modrinth', project.platforms.modrinth, project.type)}
            className="border-brand-modrinth/40 from-primary to-brand-modrinth/20 [&>svg]:text-brand-modrinth"
          />
        )}
        {platformProject.discord_url && (
          <ExternalLink
            text="Discord"
            icon={DiscordIcon}
            href={platformProject.discord_url}
            className="border-brand-discord/70 from-primary to-brand-discord/20 [&>svg]:text-brand-discord"
          />
        )}
        {platformProject.source_url &&
          (platformProject.source_url.startsWith('https://github.com/') ? (
            <ExternalLink
              text="GitHub"
              icon={GitHubIcon}
              href={platformProject.source_url}
              className="border-primary from-primary to-brand-github/20"
            />
          ) : (
            <ExternalLink
              text={t('links.source_code')}
              icon={CodeIcon}
              href={platformProject.source_url}
              className="border-primary from-primary to-primary-alt"
            />
          ))}
      </Section>

      <Section title={t('license.title')} icon={ScaleIcon} className="flex flex-row flex-wrap gap-4">
        <LicenseBadge name={t('license.project')} icon={PencilRulerIcon}>
          <ProjectLicenseBody license={info.licenses?.project} />
        </LicenseBadge>
        <LicenseBadge name={t('license.wiki')} icon={BookOpenTextIcon}>
          <span className="text-center text-base">
            {t.rich('license.default', {
              link: (chunks: ReactNode) => (
                <PageLink href="/about/tos#copyright-policy" className="!text-base" target="_blank">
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
