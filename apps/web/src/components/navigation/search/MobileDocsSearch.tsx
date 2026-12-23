'use client';

import { useTranslations } from 'next-intl';
import { ArrowLeftIcon, GlobeIcon, HouseIcon, SearchIcon } from 'lucide-react';
import { Button } from '@repo/ui/components/button';
import { useContext, useEffect, useRef } from 'react';
import { CSSTransition } from 'react-transition-group';
import useWikiSearch from '@/components/navigation/search/useWikiSearch';
import { cn } from '@repo/ui/lib/utils';
import {
  LoadingSearchState,
  NoSearchResults,
  SearchResultWidget
} from '@/components/navigation/search/SearchResultWidget';
import { MobileNavContext } from '@/components/docs/side/MobileNavContext';

function SearchScreen({ locale }: { locale: string }) {
  const t = useTranslations('DocsSearchBar');

  const nodeRef = useRef(null);
  const { open, setOpen } = useContext(MobileNavContext)!;
  const { project, searchQuery, results, loading, local, setLocal, handleSearch, reset } = useWikiSearch(locale);

  useEffect(() => {
    reset();
  }, [open]);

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
              <ArrowLeftIcon className="absolute top-1/2 left-2 h-5 w-5 -translate-y-1/2 icon-secondary" />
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
          {loading && <LoadingSearchState mobile />}

          {!loading &&
            results &&
            (results.hits.length > 0 ? (
              <div className="slim-scrollbar flex h-[90vh] flex-col gap-2 overflow-y-auto">
                {...results.hits.map((r) => <SearchResultWidget key={r.id} result={r} mobile />)}
              </div>
            ) : (
              <NoSearchResults mobile />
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
