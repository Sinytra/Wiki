import { Homepage } from '@sinytra/wiki-api-types';

export const DEFAULT_HOMEPAGE: Homepage = {
  gallery: true,
  sections: [
    { id: 'description', type: 'description' },
    { id: 'navigation', type: 'navigation' },
    { id: 'links', type: 'links' }
  ],
  links: [],
  featured: [],
  resolved_links: {}
};
