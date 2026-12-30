import createMDX from '@next/mdx';
import { type CodeHikeConfig } from 'codehike/mdx';
import type { NextConfig } from 'next';

export interface LegacyRedirect {
  source: string;
  destination: string;
  permanent?: boolean;
}

const chConfig: CodeHikeConfig = {
  components: { code: 'CodeHikeCode' }
};

export const legacyRedirects: LegacyRedirect[] = [
  {
    source: '/:lang/mod/:project',
    destination: '/:lang/project/:project/latest',
    permanent: true
  },
  {
    source: '/:lang((?!dev/)[^/]+)/project/:project',
    destination: '/:lang/project/:project/latest',
    permanent: true
  },
  {
    source: '/:lang/mod/:project/docs/:path*',
    destination: '/:lang/project/:project/latest/docs/:path*',
    permanent: true
  },
  {
    source: '/:lang((?!dev/)[^/]+)/project/:project/docs/:path*',
    destination: '/:lang/project/:project/latest/docs/:path*',
    permanent: true
  }
];

export const baseNextConfig = {
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
  images: {
    remotePatterns: [{ hostname: 'media.forgecdn.net' }, { hostname: 'cdn.modrinth.com' }]
  },
  transpilePackages: ['@repo/ui', '@repo/service', '@repo/forms', '@sinytra/wiki-api-types'],
  serverExternalPackages: ['@sinytra/wiki-wasm'],
  experimental: {
    globalNotFound: true,
    optimizePackageImports: ['shiki', 'date-fns', 'country-flag-icons', 'codehike', 'lucide-react']
  },
  agentRules: false
} satisfies NextConfig;

export function withMdxConfig(config: NextConfig): NextConfig {
  const withMDX = createMDX({
    options: {
      remarkPlugins: [['remark-gfm'], ['remark-codehike', chConfig]],
      rehypePlugins: [['rehype-slug']],
      recmaPlugins: [['recma-codehike', chConfig]]
    }
  }) as (config: NextConfig) => NextConfig;
  return withMDX(config);
}
