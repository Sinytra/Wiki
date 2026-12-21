'use client';

import { useTranslations } from 'next-intl';
import { ArrowLeftIcon, FileTextIcon, GlobeIcon, HouseIcon, LoaderCircleIcon, SearchIcon } from 'lucide-react';
import { Button } from '@repo/ui/components/button';
import { useContext, useEffect, useRef, useState } from 'react';
import type { WikiSearchResult, WikiSearchResults } from '@repo/service/client';
import ImageWithFallback from '@/components/util/ImageWithFallback';
import { useDebouncedCallback } from 'use-debounce';
import { CSSTransition } from 'react-transition-group';
import { NavLink } from '@/components/navigation/link/NavLink';
import { SearchContext } from '@/components/navigation/search/SearchContext';
import { cn } from '@repo/ui/lib/utils';
import SearchResultBadge from '@/components/navigation/search/SearchResultBadge';
import SearchResultTitle from '@/components/navigation/search/SearchResultTitle';
import { MobileNavContext } from '@/components/docs/side/MobileNavContext';

// TODO Deduplicate with DocsSearchBar
function SearchResultWidget({ result }: { result: WikiSearchResult }) {
  const t = useTranslations('ProjectTypes');
  const u = useTranslations('SearchResultType');

  return (
    <NavLink
      href={result.href}
      className={`z-50 flex cursor-pointer flex-row gap-2 rounded-xs border border-secondary bg-primary-alt px-1 py-1.5 text-primary`}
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
      <div
        className={`flex w-full flex-col justify-between overflow-hidden py-0.5 text-ellipsis [&_span]:overflow-hidden [&_span]:text-ellipsis`}
      >
        <SearchResultTitle result={result} />
        {result.entry_type == 'project' ? (
          <span className="text-secondary">
            <span className="text-secondary">{t(result.project_type)}</span>
          </span>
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

function LoadingSearchState() {
  const t = useTranslations('DocsSearchBar');

  return (
    <div
      className={`z-50 flex h-16 flex-row items-center justify-center gap-2 rounded-xs border border-secondary bg-primary-alt px-1 py-1.5 text-secondary`}
    >
      <LoaderCircleIcon className="mr-2 h-5 w-5 animate-spin" />
      {t('loading')}
    </div>
  );
}

function NoSearchResults() {
  const t = useTranslations('DocsSearchBar');

  return (
    <div
      className={`z-50 flex h-16 flex-row items-center justify-center gap-2 rounded-xs border border-secondary bg-primary-alt px-1 py-1.5 text-secondary`}
    >
      {t('no_results')}
    </div>
  );
}

function SearchScreen({ locale }: { locale: string }) {
  const t = useTranslations('DocsSearchBar');

  const nodeRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<WikiSearchResults | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const { project } = useContext(SearchContext)!;
  const { open, setOpen } = useContext(MobileNavContext)!;
  const [local, setLocal] = useState<boolean>(project != null);

  useEffect(() => {
    setSearchQuery('');
    setResults(null);
    setLoading(false);
  }, [open]);

  const debouncedSearch = useDebouncedCallback(async (query) => {
    let pending = true;

    setTimeout(() => {
      if (searchQuery && pending) {
        setLoading(true);
      }
    }, 500);

    const { default: wikiSearchClient } = await import('@repo/service/client/search');
    const res = await wikiSearchClient.searchWiki(query, locale, local && project ? project.id : null);
    setResults(res);

    pending = false;
    setLoading(false);
  }, 200);
  const handleSearch = (query: string) => {
    setSearchQuery(query);

    if (!query || query.length === 0) {
      setResults(null);
      setLoading(false);
      return;
    }

    return debouncedSearch(query);
  };

  useEffect(() => {
    setLocal(project != null);
  }, [project]);

  useEffect(() => {
    if (searchQuery.length > 0) {
      debouncedSearch(searchQuery);
    }
    debouncedSearch.flush();
  }, [local]);

  const ScopeIcon = local ? HouseIcon : GlobeIcon;

  return (
    <CSSTransition nodeRef={nodeRef} in={open === 'search'} timeout={200} classNames="fade" unmountOnExit>
      <div
        ref={nodeRef}
        className="fixed top-0 right-0 bottom-0 left-0 z-50 h-[100vh] w-full overflow-hidden bg-primary"
      >
        <div className="innerFadeContainer flex flex-col gap-4 p-4">
          <div className="relative">
            <button onClick={() => setOpen('none')}>
              <ArrowLeftIcon className="absolute top-1/2 left-2 h-5 w-5 -translate-y-1/2 text-secondary" />
            </button>

            {project && (
              <button
                className={cn(
                  'inset absolute top-1/2 right-2 -translate-y-1/2 rounded-sm',
                  'flex flex-row items-center gap-1',
                  'border border-secondary bg-secondary px-1.5 py-1'
                )}
                onClick={() => setLocal(!local)}
              >
                <ScopeIcon className="size-3.5 stroke-2 text-primary" />
                <span className="text-xs">{t(`scope.${local ? 'local' : 'global'}`)}</span>
              </button>
            )}

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className={`w-full cursor-pointer rounded-xs border border-secondary bg-primary-alt p-2 px-8 text-center text-sm text-ellipsis placeholder:text-tertiary focus:cursor-text focus:outline-1 focus:outline-secondary`}
              placeholder={t('placeholder')}
              autoFocus
            />
          </div>
          {loading && <LoadingSearchState />}

          {!loading &&
            results &&
            (results.hits.length > 0 ? (
              <div className="slim-scrollbar flex h-[90vh] flex-col gap-2 overflow-y-auto">
                {...results.hits.map((r) => <SearchResultWidget key={r.id} result={r} />)}
              </div>
            ) : (
              <NoSearchResults />
            ))}
        </div>
      </div>
    </CSSTransition>
  );
}

export default function MobileDocsSearch({ locale }: { locale: string }) {
  const { open, setOpen } = useContext(MobileNavContext)!;

  useEffect(() => {
    if (open === 'search') {
      document.querySelectorAll('html, body').forEach((e) => e.classList.add('navScrollLock'));
    } else {
      document.querySelectorAll('html, body').forEach((e) => e.classList.remove('navScrollLock'));
    }
  }, [open]);

  return (
    <div className="sm:hidden">
      <Button variant="ghost" size="icon" onClick={() => setOpen(open !== 'search' ? 'search' : 'none')}>
        <SearchIcon className="h-4 w-4 text-primary" />
      </Button>
      <SearchScreen locale={locale} />
    </div>
  );
}
