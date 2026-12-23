import type { ComponentType, CSSProperties, ReactNode } from 'react';
import { MonitorIcon, MonitorSmartphoneIcon, ServerIcon } from 'lucide-react';
import { formatGameVersions, PlatformProject, ProjectSide } from '@repo/shared/platforms';
import { useTranslations } from 'next-intl';
import { ProjectCategories, ProjectLoader, ProjectLoaders } from '@/lib/project/projectTypes';
import CollapsibleBadges from '@/components/docs/project/CollapsibleBadges';

type IconComponent = ComponentType<{ className?: string }>;

const MAX_VERSIONS = 5;

const sideIcons: Record<ProjectSide, IconComponent> = {
  client: MonitorIcon,
  server: ServerIcon,
  client_and_server: MonitorSmartphoneIcon
};

function Attribute({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-base">{title}</h3>
      <div className="flex flex-row flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function Badge({ style, children }: { style?: CSSProperties; children: ReactNode }) {
  return (
    <span
      className="inline-flex h-6.5 items-center gap-1.5 rounded-sm border border-secondary/50 bg-secondary px-2.5 text-sm leading-none whitespace-nowrap text-secondary-alt"
      style={style}
    >
      {children}
    </span>
  );
}

function LoaderIcon({ loader: { logo, monochrome } }: { loader: ProjectLoader }) {
  if (!logo) {
    return null;
  }

  const url = `/static/loaders/${logo}`;
  return monochrome ? (
    <span className="size-4 shrink-0 bg-current" style={{ mask: `url(${url}) center / contain no-repeat` }} />
  ) : (
    <img src={url} alt="" className="size-4 shrink-0 object-contain" />
  );
}

export default function ProjectAttributes({
  project,
  releasedVersions
}: {
  project: PlatformProject;
  releasedVersions: string[];
}) {
  const t = useTranslations('ProjectHomepage.attributes');
  const categoryNames = useTranslations('ProjectCategories');

  const versions = formatGameVersions(project.game_versions, releasedVersions);
  const loaders = Object.entries(ProjectLoaders).filter(([id]) => project.loaders?.includes(id));
  const categories = project.categories.filter((c) => ProjectCategories[c] !== undefined);
  const SideIcon = project.side && sideIcons[project.side];

  const versionBadges = versions.map((version) => <Badge key={version}>{version}</Badge>);

  return (
    <div className="flex flex-row flex-wrap gap-x-10 gap-y-5 empty:hidden">
      {versions.length > 0 && (
        <Attribute title={t('game_versions')}>
          {versions.length > MAX_VERSIONS ? (
            <CollapsibleBadges
              visible={versionBadges.slice(0, MAX_VERSIONS)}
              more={t('show_more')}
              less={t('show_less')}
            >
              {versionBadges.slice(MAX_VERSIONS)}
            </CollapsibleBadges>
          ) : (
            versionBadges
          )}
        </Attribute>
      )}
      {loaders.length > 0 && (
        <Attribute title={t('loaders')}>
          {loaders.map(([id, loader]) => (
            <Badge key={id} style={{ color: `var(--c-loader-${id}, var(--c-text-secondary-alt))` }}>
              <LoaderIcon loader={loader} />
              {loader.name}
            </Badge>
          ))}
        </Attribute>
      )}
      {project.side && SideIcon && (
        <Attribute title={t('environment')}>
          <Badge>
            <SideIcon className="size-4 shrink-0" />
            {t(`side.${project.side}`)}
          </Badge>
        </Attribute>
      )}
      {categories.length > 0 && (
        <Attribute title={t('tags')}>
          {categories.map((category) => {
            const CategoryIcon = ProjectCategories[category]!;
            return (
              <Badge key={category}>
                <CategoryIcon className="size-3.5 shrink-0" />
                {categoryNames(category as never)}
              </Badge>
            );
          })}
        </Attribute>
      )}
    </div>
  );
}
