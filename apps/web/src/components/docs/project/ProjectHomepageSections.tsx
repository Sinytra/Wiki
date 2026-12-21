import { ComponentType } from 'react';
import { CopyrightIcon, HelpCircleIcon } from 'lucide-react';
import { PlatformProject } from '@repo/shared/platforms';
import { ProjectCategories } from '@/lib/project/projectTypes';
import { ResolvedLicense } from '@/lib/project/projectInfo';
import { cn } from '@repo/ui/lib/utils';
import PageLink from '@/components/docs/PageLink';
import TooltipText from '@/components/docs/shared/util/TooltipText';
import { useTranslations } from 'next-intl';

type IconComponent = ComponentType<{ className?: string }>;

export function Section({
  title,
  icon: Icon,
  children,
  className
}: {
  title: string;
  icon: IconComponent;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className="mb-2 flex flex-col gap-4">
      <h2 className="flex flex-row items-center gap-2 border-b border-secondary pb-2 text-xl">
        <Icon className="h-5 w-5" />
        {title}
      </h2>
      <div className={className}>{children}</div>
    </div>
  );
}

export function SubpageLink({
  title,
  icon: Icon,
  desc,
  href
}: {
  title: string;
  icon: IconComponent;
  desc: string;
  href: string;
}) {
  return (
    <a href={`latest/${href}`}>
      <div className="flex w-fit min-w-[17rem] flex-col gap-2 rounded-sm border border-tertiary bg-primary-alt/50 p-3 hover:bg-secondary/20">
        <div className="flex flex-row items-center gap-3 text-lg">
          <Icon className="h-5 w-5" />
          {title}
        </div>
        <span className="text-sm text-secondary">{desc}</span>
      </div>
    </a>
  );
}

export function ExternalLink({
  text,
  icon: Icon,
  href,
  className
}: {
  text: string;
  icon: IconComponent;
  href: string;
  className?: string;
}) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      <div
        className={cn(
          `flex max-w-48 min-w-36 cursor-pointer flex-row items-center justify-center gap-2 rounded-sm border bg-gradient-to-b p-2 hover:to-60% sm:p-3`,
          className
        )}
      >
        <Icon className="size-4 shrink-0 sm:size-5" />
        {text}
      </div>
    </a>
  );
}

export function AvailableVersions({ versions }: { versions: string[] }) {
  return (
    <TooltipText
      hint={
        <ul>
          {...versions
            .reverse()
            .slice(1)
            .map((s, i) => <li key={i}>{s}</li>)}
        </ul>
      }
    >
      {versions.length} game versions
    </TooltipText>
  );
}

export function ProjectTags({ project }: { project: PlatformProject }) {
  const categories = useTranslations('ProjectCategories');

  return (
    <div className="space-x-2">
      {project.categories
        .filter((t) => ProjectCategories[t] !== undefined)
        .map((tag) => (
          <span key={tag} className="rounded-md bg-secondary px-2 py-1 text-xs text-secondary-alt">
            {categories(tag as never)}
          </span>
        ))}
    </div>
  );
}

export function LicenseBadge({
  name,
  icon: Icon,
  children
}: {
  name: string;
  icon: IconComponent;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex max-w-84 min-w-72 flex-col gap-2 rounded-sm border border-secondary/50 bg-primary-alt p-4">
      <div className="flex flex-row items-center gap-3 text-base font-medium">
        <Icon className="size-5 shrink-0" />
        <span>{name}</span>
      </div>

      <hr className="mb-1" />

      {children}
    </div>
  );
}

export function ProjectLicenseBody({ license }: { license: ResolvedLicense | undefined | null }) {
  const t = useTranslations('ProjectHomepage');

  if (!license) {
    return (
      <p className="m-auto flex flex-row items-center gap-2 text-secondary">
        <HelpCircleIcon className="size-4" />
        {t('license.unknown')}
      </p>
    );
  }

  if (license.isDefaultArrLicense) {
    return (
      <div className="m-auto flex flex-row items-center gap-2">
        <CopyrightIcon className="mb-0.5 w-4" />
        <PageLink href="https://choosealicense.com/no-permission" target="_blank">
          {t('license.arr')}
        </PageLink>
      </div>
    );
  }

  const Wrapper = license.url
    ? ({ children }: { children: React.ReactNode }) => (
        <PageLink href={license.url!} className="text-center" target="_blank">
          {children}
        </PageLink>
      )
    : ({ children }: { children: React.ReactNode }) => children;

  return (
    <div className="m-auto flex flex-row items-center gap-2 text-center">
      <Wrapper>{license.name}</Wrapper>
    </div>
  );
}
