import { getTranslations } from 'next-intl/server';
import type { ComponentType } from 'react';
import { BugIcon, CodeIcon, HeartIcon, LinkIcon } from 'lucide-react';
import { HomepageLink, ProjectData } from '@sinytra/wiki-api-types';
import platforms, { PlatformProject } from '@repo/shared/platforms';
import CurseForgeColorIcon from '@repo/ui/icons/CurseForgeColorIcon';
import ModrinthIcon from '@repo/ui/icons/ModrinthIcon';
import DiscordIcon from '@repo/ui/icons/DiscordIcon';
import GitHubIcon from '@repo/ui/icons/GitHubIcon';
import KoFiIcon from '@repo/ui/icons/KoFiIcon';
import PatreonIcon from '@repo/ui/icons/PatreonIcon';
import YouTubeIcon from '@repo/ui/icons/YouTubeIcon';
import { ExternalLink } from '@/components/docs/project/ProjectHomepageSections';

interface LinkStyle {
  name: string;
  icon: ComponentType<{ className?: string }>;
  className: string;
}

const NEUTRAL_STYLE = 'border-secondary from-primary to-primary-alt';
const COLOR_STYLE = 'border-(--link-color)/40 from-primary to-(--link-color)/20';

async function getLucideIcon(name: string): Promise<LinkStyle['icon'] | undefined> {
  const { icons } = await import('lucide-react');
  return Object.hasOwn(icons, name) ? icons[name as keyof typeof icons] : undefined;
}

export default async function ProjectLinks({
  project,
  platformProject,
  links
}: {
  project: ProjectData;
  platformProject: PlatformProject;
  links: HomepageLink[];
}) {
  const t = await getTranslations('ProjectHomepage');

  const getPreset = ({ id, url }: HomepageLink): LinkStyle | undefined => {
    switch (id) {
      case 'discord':
        return {
          name: 'Discord',
          icon: DiscordIcon,
          className: 'border-brand-discord/50 from-primary to-brand-discord/20 [&_svg]:text-brand-discord'
        };
      case 'source':
        return url.startsWith('https://github.com/')
          ? { name: 'GitHub', icon: GitHubIcon, className: 'border-secondary from-primary to-brand-github/20' }
          : { name: t('links.source_code'), icon: CodeIcon, className: NEUTRAL_STYLE };
      case 'issues':
        return { name: t('links.issues'), icon: BugIcon, className: NEUTRAL_STYLE };
      case 'kofi':
        return {
          name: 'Ko-fi',
          icon: KoFiIcon,
          className: 'border-brand-kofi/40 from-primary to-brand-kofi/20 [&_svg]:text-brand-kofi'
        };
      case 'donate':
        return {
          name: t('links.donate'),
          icon: HeartIcon,
          className: 'border-brand-donate/40 from-primary to-brand-donate/20 [&_svg]:text-brand-donate'
        };
      case 'patreon':
        return {
          name: 'Patreon',
          icon: PatreonIcon,
          className: 'border-brand-patreon/40 from-primary to-brand-patreon/20 [&_svg]:text-brand-patreon'
        };
      case 'youtube':
        return {
          name: 'YouTube',
          icon: YouTubeIcon,
          className: 'border-brand-youtube/40 from-primary to-brand-youtube/20 [&_svg]:text-brand-youtube'
        };
    }
  };

  const platformLinks: HomepageLink[] = [
    { id: 'discord', url: platformProject.discord_url },
    { id: 'source', url: platformProject.source_url },
    { id: 'issues', url: platformProject.issues_url },
    { id: 'kofi', url: platformProject.kofi_url },
    { id: 'patreon', url: platformProject.patreon_url },
    { id: 'donate', url: platformProject.donate_url }
  ].flatMap(({ id, url }) => (url ? [{ id, url }] : []));
  const isPlatformLink = (id: string) => platformLinks.some((link) => link.id === id);

  const allLinks = [
    ...platformLinks.map((link) => links.find((l) => l.id === link.id) ?? link),
    ...links.filter((link) => !isPlatformLink(link.id))
  ];
  const resolvedLinks = await Promise.all(
    allLinks.map(async (link) => {
      const preset = getPreset(link);
      const icon = link.icon ? await getLucideIcon(link.icon) : undefined;
      return {
        ...link,
        name: link.name ?? preset?.name ?? link.id,
        icon: icon ?? preset?.icon ?? LinkIcon,
        className: link.color ? COLOR_STYLE : (preset?.className ?? NEUTRAL_STYLE)
      };
    })
  );

  return (
    <>
      {project.platforms.curseforge && (
        <ExternalLink
          text="CurseForge"
          icon={CurseForgeColorIcon}
          href={platforms.getProjectURL('curseforge', project.platforms.curseforge, project.type)}
          className="border-brand-curseforge/35 from-primary to-brand-curseforge/20"
        />
      )}
      {project.platforms.modrinth && (
        <ExternalLink
          text="Modrinth"
          icon={ModrinthIcon}
          href={platforms.getProjectURL('modrinth', project.platforms.modrinth, project.type)}
          className="border-brand-modrinth/35 from-primary to-brand-modrinth/20 [&_svg]:text-brand-modrinth"
        />
      )}
      {resolvedLinks.map((link) => (
        <ExternalLink
          key={link.id}
          text={link.name}
          icon={link.icon}
          href={link.url}
          color={link.color}
          className={link.className}
        />
      ))}
    </>
  );
}
