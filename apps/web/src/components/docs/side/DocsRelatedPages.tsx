import { getTranslations } from 'next-intl/server';
import { FileTextIcon } from 'lucide-react';
import { PageLinks, ProjectContext } from '@repo/shared/types/service';
import service from '@/lib/service';
import { CurrentPage, getRelatedPages, RelatedPage } from '@/lib/project/game/content';
import { NavLink } from '@/components/navigation/link/NavLink';
import ImageWithFallback from '@/components/util/ImageWithFallback';

const MAX_RELATED_PAGES = 10;
const VANILLA_WIKI_ICON = '/static/vanilla_wiki_fav.png';

interface Props {
  ctx: ProjectContext;
  links: PageLinks;
  current: CurrentPage;
}

async function getIconSrc(page: RelatedPage, ctx: ProjectContext): Promise<string | null> {
  if (page.type === 'vanilla') {
    return VANILLA_WIKI_ICON;
  }
  if (page.icon == null) {
    return null;
  }
  const asset = await service.getAsset(page.icon, ctx);
  return asset?.src ?? null;
}

export default async function DocsRelatedPages({ ctx, links, current }: Props) {
  const pages = getRelatedPages(ctx, links, current, MAX_RELATED_PAGES);
  if (pages.length === 0) {
    return null;
  }

  const t = await getTranslations('DocsRelatedPages');
  const icons = await Promise.all(pages.map((page) => getIconSrc(page, ctx)));

  return (
    <div className="mt-6 border-t border-tertiary pt-4">
      <h3 className="mb-3 text-sm font-semibold text-secondary">{t('title')}</h3>
      <ul className="flex flex-col gap-2 pl-2 text-sm">
        {pages.map((page, index) => {
          const iconSize = icons[index] == VANILLA_WIKI_ICON ? 24 : 28;

          return (
            <li key={page.url}>
              <NavLink
                href={page.url}
                title={page.title}
                className="flex min-w-0 items-center gap-2 align-middle text-secondary transition-colors hover:text-primary"
              >
                <ImageWithFallback
                  src={icons[index]}
                  width={iconSize}
                  height={iconSize}
                  className="sharpRendering"
                  wrapper={{ className: 'size-7 flex justify-center items-center' }}
                  strokeWidth={1.5}
                  fallback={
                    page.type === 'docs' ? (
                      <FileTextIcon
                        strokeWidth={1.5}
                        className="text-secondary opacity-40"
                        width={iconSize}
                        height={iconSize}
                      />
                    ) : undefined
                  }
                />
                <span className="truncate">{page.title}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
