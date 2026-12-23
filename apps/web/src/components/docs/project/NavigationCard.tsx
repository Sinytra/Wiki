import type { ComponentType, ReactNode } from 'react';
import { ProjectContext } from '@repo/shared/types/service';
import service from '@/lib/service';
import ImageWithFallback from '@/components/util/ImageWithFallback';

export function NavigationGroup({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      {title && <h3 className="text-base">{title}</h3>}
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">{children}</div>
    </div>
  );
}

export async function NavigationCard({
  title,
  desc,
  href,
  icon: Icon,
  asset,
  ctx
}: {
  title: string;
  desc: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
  asset?: string | null;
  ctx: ProjectContext;
}) {
  const image = asset ? await service.assets.get(asset, ctx) : null;

  return (
    <a
      href={href}
      title={title}
      className="flex min-w-0 flex-row items-center gap-2 rounded-sm border border-tertiary bg-primary-alt p-2 hover:bg-secondary/20 sm:gap-3 sm:p-3"
    >
      <ImageWithFallback
        src={image?.src}
        width={32}
        height={32}
        className="sharpRendering size-7.5 object-contain sm:size-9"
        wrapper={{ className: 'flex size-8 items-center justify-center rounded-sm sm:size-10' }}
        fallback={<Icon className="size-5 icon-secondary opacity-80 sm:size-6 dark:opacity-75" />}
      />
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-sm font-medium sm:text-base">{title}</span>
        <span className="truncate text-xs text-secondary sm:text-sm">{desc}</span>
      </span>
    </a>
  );
}
