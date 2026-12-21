'use client';

import { useTranslations } from 'next-intl';
import { FileTextIcon, LoaderCircleIcon } from 'lucide-react';
import { cn } from '@repo/ui/lib/utils';
import type { WikiSearchResult } from '@repo/service/client';
import ImageWithFallback from '@/components/util/ImageWithFallback';
import { NavLink } from '@/components/navigation/link/NavLink';
import SearchResultBadge from '@/components/navigation/search/SearchResultBadge';
import SearchResultTitle from '@/components/navigation/search/SearchResultTitle';

export function SearchResultWidget({ result, mobile }: { result: WikiSearchResult; mobile?: boolean }) {
  const t = useTranslations('ProjectTypes');
  const u = useTranslations('SearchResultType');

  return (
    <NavLink
      href={result.href}
      className={cn(
        'z-50 flex cursor-pointer flex-row gap-2 bg-primary-alt px-1 py-1.5 text-primary',
        mobile ? 'rounded-xs border border-secondary' : 'first:rounded-t-sm last:rounded-b-sm hover:bg-secondary'
      )}
    >
      <div className="size-[48px] shrink-0 overflow-hidden rounded-xs p-1">
        <ImageWithFallback
          src={result.icon_asset?.src}
          width={48}
          height={48}
          alt={result.project_id}
          fbIcon={FileTextIcon}
          fixedSize
        />
      </div>
      <div className="flex w-full flex-col justify-between overflow-hidden py-0.5 text-ellipsis [&_span]:overflow-hidden [&_span]:text-ellipsis">
        <SearchResultTitle result={result} />
        {result.entry_type == 'project' ? (
          <span className="text-secondary">{t(result.project_type)}</span>
        ) : (
          <div className="flex flex-col gap-1">
            <span className="text-md text-secondary">{result.project_name}</span>
          </div>
        )}
      </div>
      <div className="mx-1">
        <SearchResultBadge variant={result.entry_type}>{u(result.entry_type)}</SearchResultBadge>
      </div>
    </NavLink>
  );
}

export function LoadingSearchState({ mobile }: { mobile?: boolean }) {
  const t = useTranslations('DocsSearchBar');

  return (
    <div
      className={cn(
        'z-50 flex h-16 flex-row items-center justify-center gap-2 bg-primary-alt px-1 py-1.5 text-secondary',
        mobile ? 'rounded-xs border border-secondary' : 'first:rounded-t-sm last:rounded-b-sm'
      )}
    >
      <LoaderCircleIcon className="mr-2 h-5 w-5 animate-spin" />
      {t('loading')}
    </div>
  );
}

export function NoSearchResults({ mobile }: { mobile?: boolean }) {
  const t = useTranslations('DocsSearchBar');

  return (
    <div
      className={cn(
        'z-50 flex h-16 flex-row items-center justify-center gap-2 bg-primary-alt px-1 py-1.5 text-secondary',
        mobile ? 'rounded-xs border border-secondary' : 'first:rounded-t-sm last:rounded-b-sm'
      )}
    >
      {t('no_results')}
    </div>
  );
}
