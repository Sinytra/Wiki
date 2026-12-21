import { withSentryConfig } from '@sentry/nextjs/config';
import createNextIntlPlugin from 'next-intl/plugin';
import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';
import { baseNextConfig, legacyRedirects, withMdxConfig } from '@repo/next-config';

const withNextIntl = createNextIntlPlugin('./src/components/i18n/request.tsx');

const PREVIEWER_STUB_ALIAS = { '@repo/previewer': '@repo/previewer/stub' };

const createNextConfig = (phase: string): NextConfig => ({
  ...baseNextConfig,
  ...(phase !== PHASE_DEVELOPMENT_SERVER && {
    turbopack: {
      resolveAlias: PREVIEWER_STUB_ALIAS
    },
    webpack: (config) => {
      config.resolve.alias = { ...config.resolve.alias, '@repo/previewer$': PREVIEWER_STUB_ALIAS['@repo/previewer'] };
      return config;
    }
  }),
  typescript: {
    tsconfigPath: phase === PHASE_DEVELOPMENT_SERVER ? 'tsconfig.dev.json' : 'tsconfig.json'
  },
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: '/:locale/project/:slug/:version/docs.md',
          destination: '/api/raw/:locale/:slug/:version/docs'
        },
        {
          source: '/:locale/project/:slug/:version/docs/:path(.*)\\.md',
          destination: '/api/raw/:locale/:slug/:version/docs/:path'
        },
        {
          source: '/:locale/project/:slug/:version/content/:id.md',
          destination: '/api/raw/:locale/:slug/:version/content/:id'
        }
      ],
      afterFiles: [],
      fallback: []
    };
  },
  // Backwards compatibility only
  async redirects() {
    return [
      {
        source: '/blog/post/:path',
        destination: '/blog/:path',
        permanent: true
      },
      ...legacyRedirects,
      ...JSON.parse(process.env.REDIRECTS || '[]')
    ];
  },
  outputFileTracingIncludes: {
    '/\\[locale\\]': ['../../blogs/*.mdx'],
    '/blog': ['../../blogs/*.mdx'],
    '/blog/\\[slug\\]': ['../../blogs/*.mdx']
  },
  assetPrefix: process.env.STATIC_ASSETS_URL
});

export default function nextConfig(phase: string) {
  return withSentryConfig(withNextIntl(withMdxConfig(createNextConfig(phase))), {
    silent: !process.env.CI,
    widenClientFileUpload: !!process.env.SENTRY_AUTH_TOKEN,
    telemetry: false,
    applicationKey: 'moddedwiki',
    bundleSizeOptimizations: {
      excludeDebugStatements: process.env.NODE_ENV === 'production'
    }
  });
}
