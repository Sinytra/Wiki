import { Homepage } from '@sinytra/wiki-api-types';

export const DEFAULT_HOMEPAGE: Homepage = {
  sections: [
    { id: 'description', type: 'description' },
    { id: 'gallery', type: 'gallery' },
    { id: 'navigation', type: 'navigation' },
    { id: 'links', type: 'links' }
  ],
  links: [],
  featured: [],
  resolved_links: {}
};
