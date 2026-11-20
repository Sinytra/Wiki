import { AssetLocation } from '@repo/shared/assets';
import { ProjectType } from '@sinytra/wiki-api-types';

export type SearchResultType = 'project' | 'documentation' | 'content';

export interface BaseSearchResult {
  id: string;
  title: string;
  project_id: string;
  project_name: string;
  project_type: ProjectType;
  icon?: string | null;
}

export interface ProjectSearchResult extends BaseSearchResult {
  entry_type: 'project';
  project_icon_url?: string | null;
}

export interface PageSearchResult extends BaseSearchResult {
  page_ref: string;
  headings?: string[];
  heading_ids?: string[];
}

export interface DocumentSearchResult extends PageSearchResult {
  entry_type: 'documentation';
}

export interface ContentSearchResult extends PageSearchResult {
  entry_type: 'content';
  item_ids: string[];
}

export type SearchResult = ProjectSearchResult | DocumentSearchResult | ContentSearchResult;

export type WikiSearchResult = SearchResult & {
  href: string;
  icon_asset: AssetLocation | null;
  matched_heading: string | null;
};

export interface WikiSearchResults {
  total: number;
  hits: WikiSearchResult[];
}
