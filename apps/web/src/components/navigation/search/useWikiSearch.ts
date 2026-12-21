'use client';

import { useContext, useEffect, useState } from 'react';
import { useDebouncedCallback } from 'use-debounce';
import type { WikiSearchResults } from '@repo/service/client';
import { SearchContext } from '@/components/navigation/search/SearchContext';

export default function useWikiSearch(locale: string) {
  const { project } = useContext(SearchContext)!;
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<WikiSearchResults | null>(null);
  const [loading, setLoading] = useState(false);
  const [local, setLocal] = useState(project != null);

  const debouncedSearch = useDebouncedCallback(async (query: string, useLocal: boolean) => {
    const loadingTimer = setTimeout(() => setLoading(true), 500);
    try {
      const { default: wikiSearchClient } = await import('@repo/service/client/search');
      const res = await wikiSearchClient.searchWiki(query, locale, useLocal && project ? project.id : null);
      setResults(res);
    } finally {
      clearTimeout(loadingTimer);
      setLoading(false);
    }
  }, 200);

  useEffect(() => {
    setLocal(project != null);
  }, [project]);

  useEffect(() => {
    if (searchQuery.length > 0) {
      void debouncedSearch(searchQuery, local);
    }
    void debouncedSearch.flush();
  }, [local]);

  function handleSearch(query: string) {
    setSearchQuery(query);

    if (!query) {
      setResults(null);
      setLoading(false);
      return;
    }

    void debouncedSearch(query, local);
  }

  function clearResults() {
    setResults(null);
  }

  function reset() {
    setSearchQuery('');
    setResults(null);
    setLoading(false);
  }

  return { project, searchQuery, results, loading, local, setLocal, handleSearch, clearResults, reset };
}
