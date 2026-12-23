import React, { ComponentType, CSSProperties, ReactNode } from 'react';
import { CopyrightIcon, HelpCircleIcon } from 'lucide-react';
import { ResolvedLicense } from '@/lib/project/projectInfo';
import { cn } from '@repo/ui/lib/utils';
import PageLink from '@/components/docs/PageLink';
import { useTranslations } from 'next-intl';

type IconComponent = ComponentType<{ className?: string }>;

export function Section({
  title,
  children,
  className
}: {
  title: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className="mb-2 flex flex-col gap-4">
      <h2 className="border-b border-secondary pb-2 text-xl">{title}</h2>
      <div className={className}>{children}</div>
    </div>
  );
}

export function ExternalLink({
  text,
  icon: Icon,
  href,
  color,
  className
}: {
  text: string;
  icon: IconComponent;
  href: string;
  color?: string | null;
  className?: string;
}) {
  return (
    <a href={href} title={text} target="_blank" rel="nofollow ugc noopener noreferrer" className="min-w-0">
      <div
        style={color ? ({ '--link-color': color } as CSSProperties) : undefined}
        className={cn(
          `flex h-full cursor-pointer flex-row items-center justify-center gap-2 rounded-sm border bg-gradient-to-b p-2 hover:to-60% sm:p-3`,
          className
        )}
      >
        <Icon className="size-4 shrink-0 sm:size-5" />
        <span className="truncate">{text}</span>
      </div>
    </a>
  );
}

export function LicenseBadge({
  name,
  icon: Icon,
  children
}: {
  name: string;
  icon: IconComponent;
  children?: ReactNode;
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
