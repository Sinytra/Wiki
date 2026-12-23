import { ProjectPlatform } from '@repo/shared/types/platform';
import { ProjectType } from '@sinytra/wiki-api-types';

export interface ProjectPlatformProvider {
  getProject: (slug: string) => Promise<PlatformProject>;
  getProjectAuthors: (mod: PlatformProject) => Promise<PlatformProjectAuthor[]>;
  getProjectURL: (slug: string, type: ProjectType) => string;
}

export interface PlatformProject {
  slug: string;
  name: string;
  summary: string;
  description: string;
  icon_url: string;
  categories: string[];
  // Game versions, ascending
  game_versions: string[];
  license?: PlatformProjectLicense;
  source_url?: string;
  discord_url?: string;
  issues_url?: string;
  kofi_url?: string;
  patreon_url?: string;
  donate_url?: string;
  loaders?: string[];
  side?: ProjectSide;
  gallery?: PlatformProjectImage[];

  platform: ProjectPlatform;
  project_url: string;
  extra?: PlatformProjectExtra;
  type: ProjectType;
  // For local preview CF projects
  is_placeholder?: boolean;
}

export type ProjectSide = 'client' | 'server' | 'client_and_server';

export interface PlatformProjectImage {
  url: string;
  thumbnail_url: string;
  title?: string;
  description?: string;
}

export interface PlatformProjectLicense {
  id: string;
  name: string | null;
  url: string | null;
}

export interface PlatformProjectAuthor {
  name: string;
  url: string;
}

export interface PlatformProjectExtra {
  authors?: PlatformProjectAuthor[];
}
