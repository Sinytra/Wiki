import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import locales, { DEFAULT_LOCALE_CODE } from '@repo/shared/locales';
import { ProjectRouteParams } from '@repo/shared/types/routes';
import { ProjectData, ProjectPage } from '@sinytra/wiki-api-types';
import { PlatformProject } from '@repo/shared/platforms';
import { rawPagePath } from '@/lib/discovery/rawPage';
import { getProcessURL } from '@/lib/utils';

export const SITE_NAME = 'Modded Minecraft Wiki';
export const SITE_DESCRIPTION = 'The Wiki for all of Modded Minecraft. Presented by Sinytra.';
export const OG_IMAGE_SIZE = { width: 1200, height: 630 };

export const rootMetadata = {
  title: SITE_NAME,
  applicationName: SITE_NAME,
  description: SITE_DESCRIPTION,
  metadataBase: new URL(getProcessURL()),
  openGraph: {
    siteName: SITE_NAME,
    type: 'website' as const
  },
  twitter: {
    card: 'summary_large_image' as const
  },
  other: {
    'darkreader-lock': 'true'
  }
} satisfies Metadata;

export type LocalizedPath = (prefix: string) => string;

export interface PageMetadataOptions {
  locale: string;
  path: LocalizedPath;
  languages?: string[];
  markdown?: boolean;
  image?: string;
  description?: string;
}

export function pageMetadata({ locale, path, languages, markdown, image, description }: PageMetadataOptions): Metadata {
  const langs = resolveAvailableLanguages(languages);
  const hreflang: Record<string, string> = {};
  for (const lang of langs) {
    hreflang[lang.internal] = path(lang.prefix);
  }
  if (Object.keys(hreflang).length > 0) {
    hreflang['x-default'] = path(locales.getForCode(DEFAULT_LOCALE_CODE)!.prefix);
  }

  const canonical = path(getCanonicalLocalePrefix(locale, languages));

  return {
    ...(description ? { description } : {}),
    alternates: {
      canonical,
      ...(Object.keys(hreflang).length > 0 ? { languages: hreflang } : {}),
      ...(markdown ? { types: { 'text/markdown': rawPagePath(canonical) } } : {})
    },
    openGraph: {
      siteName: SITE_NAME,
      type: 'website',
      url: canonical,
      ...(image ? { images: [{ url: image, ...OG_IMAGE_SIZE }] } : {})
    }
  };
}

export type ProjectPageMetadataOptions = Omit<PageMetadataOptions, 'locale' | 'languages' | 'image'> & {
  // OG image query params
  image?: Record<string, string>;
  translations?: string[];
};

export function projectPageMetadata(
  project: ProjectData,
  params: ProjectRouteParams,
  { image, translations, ...options }: ProjectPageMetadataOptions
): Metadata {
  return pageMetadata({
    locale: params.locale,
    languages: translations ?? project.locales,
    image: projectOgImage(params, image),
    ...options
  });
}

export async function projectWikiMetadata(
  project: ProjectData,
  { name, summary }: Pick<PlatformProject, 'name' | 'summary'>
) {
  const t = await getTranslations('ProjectMetadata');
  const kind = project.is_community ? 'community' : 'official';

  return {
    wikiTitle: t(`${kind}.wiki`, { project: name }),
    overviewTitle: t(`${kind}.overview`, { project: name }),
    description: t(`${kind}.description`, { project: name, summary })
  };
}

export function pageTranslations(project: ProjectData, page: ProjectPage | null | undefined): string[] {
  if (!page) {
    return [];
  }
  return page.translations ?? project.locales;
}

function projectOgImage(params: ProjectRouteParams, extra: Record<string, string> = {}): string {
  const query = new URLSearchParams({ slug: params.slug, locale: params.locale, version: params.version, ...extra });
  return `/api/og?${query}`;
}

export function getCanonicalLocalePrefix(locale: string, languages?: string[]): string {
  const isTranslated = resolveAvailableLanguages(languages).some((lang) => lang.prefix === locale);
  return isTranslated ? locale : locales.getForCode(DEFAULT_LOCALE_CODE)!.prefix;
}

function resolveAvailableLanguages(languages?: string[]) {
  return languages === undefined ? locales.getAvailableLocales() : resolveLanguages(languages);
}

function resolveLanguages(codes: string[]) {
  const all = new Set([DEFAULT_LOCALE_CODE, ...codes]);
  return [...all].map((code) => locales.getForDocsLocale(code)).filter((l) => l != null);
}
