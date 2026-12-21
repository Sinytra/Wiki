'use client';

import type { SearchResult, WikiSearchResult, WikiSearchResults } from './types';
import type { DocumentSchema, SearchResponse, SearchParams, SearchClient as TypesenseSearchClient } from 'typesense';
import type { SearchResponseHit } from 'typesense/lib/Typesense/Documents';
import { getDocsLink, getInternalWikiLink, getWikiProjectLink } from '@repo/shared/gameContent';
import { DEFAULT_DOCS_VERSION } from '@repo/shared/constants';
import { AssetLocation } from '@repo/shared/assets';
import { ProjectContext } from '@repo/shared/types/service';
import commonService from '../../shared/commonService';

type TypesenseErrorModule = typeof import('typesense/lib/Typesense/Errors');

interface SearchRuntime {
  client: TypesenseSearchClient;
  errors: TypesenseErrorModule;
}

let runtimePromise: Promise<SearchRuntime | null> | null = null;

function getRuntime(): Promise<SearchRuntime | null> {
  runtimePromise ??= createRuntime();
  return runtimePromise;
}

async function createRuntime(): Promise<SearchRuntime | null> {
  const endpoint = process.env.NEXT_PUBLIC_SEARCH_ENDPOINT;
  const apiKey = process.env.NEXT_PUBLIC_SEARCH_API_KEY;

  if (!endpoint || !apiKey) {
    return null;
  }

  const [typesense, errors] = await Promise.all([import('typesense'), import('typesense/lib/Typesense/Errors')]);

  const client = new typesense.SearchClient({
    nodes: [{ url: endpoint }],
    apiKey,
    connectionTimeoutSeconds: 2,
    timeoutSeconds: 5,
    numRetries: 3,
    retryIntervalSeconds: 1,
    cacheSearchResultsForSeconds: 120
  });

  return { client, errors };
}

async function searchWiki(query: string, locale: string, projectId: string | null): Promise<WikiSearchResults> {
  try {
    const results = await searchWikiInternal(query, locale, projectId);
    if (results != null) {
      return results;
    }
  } catch (e) {
    console.error('Error running search', e);
  }

  return { total: 0, hits: [] };
}

async function searchWikiInternal(
  query: string,
  locale: string,
  projectId: string | null
): Promise<WikiSearchResults | null> {
  const collectionName = process.env.NEXT_PUBLIC_SEARCH_COLLECTION;
  if (!collectionName) {
    return { total: 0, hits: [] };
  }

  const runtime = await getRuntime();
  if (!runtime) {
    return { total: 0, hits: [] };
  }

  const searchParameters: SearchParams<SearchResult> = {
    q: query,
    query_by: 'title,headings,item_ids,project_name,content,project_id,page_ref',
    query_by_weights: '8,6,6,4,2,1,1',
    filter_by: projectId ? `project_id:=${projectId}` : undefined,
    exclude_fields: 'content',
    highlight_fields: 'title,headings,content',
    highlight_affix_num_tokens: 6,
    per_page: 8,
    page: 1
  };

  const res = await searchInCollection<SearchResult>(runtime.client, runtime.errors, collectionName, searchParameters);
  if (!res) {
    return null;
  }

  if (res.found === 0 || !res.hits?.length) {
    return null;
  }

  const hits = res.hits.map((h) => {
    const base = h.document;
    const icon = getResultIcon(base, locale);
    const { heading, anchor } = getMatchedHeading(base, h.highlights);
    const href = getResultLink(base, locale) + (anchor ? `#${anchor}` : '');

    return {
      ...base,
      href,
      icon_asset: icon,
      matched_heading: heading
    } satisfies WikiSearchResult;
  });

  return { total: res.found, hits };
}

async function searchInCollection<T extends DocumentSchema>(
  client: TypesenseSearchClient,
  errors: TypesenseErrorModule,
  collectionName: string,
  params: SearchParams<T>
): Promise<SearchResponse<T> | null> {
  try {
    return await client.collections<T>(collectionName).documents().search(params, {});
  } catch (err) {
    if (err instanceof errors.RequestMalformed) {
      console.error('Bad search params:', err.httpBody);
    } else if (err instanceof errors.RequestUnauthorized) {
      console.error('Auth failed — check apiKey');
    } else if (err instanceof errors.ObjectNotFound) {
      console.error('Collection does not exist');
    } else if (err instanceof errors.ServerError) {
      console.error('Typesense server error', err.httpStatus);
    } else if (err instanceof errors.TypesenseError) {
      console.error('Typesense error', err.httpStatus, err.httpBody);
    } else {
      throw err;
    }
    return null;
  }
}

type Highlights = SearchResponseHit<SearchResult>['highlights'];

function findHighlight(highlights: Highlights, field: 'title' | 'headings' | 'content') {
  return highlights?.find((hl) => (hl.field as string) === field);
}

function getMatchedHeading(
  result: SearchResult,
  highlights: Highlights
): { heading: string | null; anchor: string | null } {
  if (result.entry_type === 'project') {
    return { heading: null, anchor: null };
  }
  const headingHl = findHighlight(highlights, 'headings');

  const index = headingHl?.indices?.[0];
  if (index == null) {
    return { heading: null, anchor: null };
  }

  return {
    heading: result.headings?.[index] ?? null,
    anchor: result.heading_ids?.[index] || null
  };
}

function getResultLink(result: SearchResult, locale: string): string {
  if (result.entry_type === 'project') {
    return getWikiProjectLink(locale, result.project_id);
  }
  if (result.entry_type === 'documentation') {
    return getDocsLink(result.page_ref, { id: result.project_id, locale, version: DEFAULT_DOCS_VERSION });
  }
  if (result.entry_type === 'content') {
    return getInternalWikiLink(result.page_ref, { locale, version: DEFAULT_DOCS_VERSION, id: result.project_id });
  }
  console.error('Unknown search result', result);
  return '';
}

function getResultIcon(result: SearchResult, locale: string): AssetLocation | null {
  if (result.entry_type === 'project' && result.project_icon_url != null) {
    return { src: result.project_icon_url, id: result.project_id };
  }

  if (result.icon == null) {
    return null;
  }

  const ctx: ProjectContext = {
    id: result.project_id,
    locale,
    version: DEFAULT_DOCS_VERSION
  };
  try {
    return commonService.getRemoteAsset(result.icon, ctx);
  } catch (e) {
    console.error('Error resolving search result icon', e);
    return null;
  }
}

export default {
  searchWiki
};
