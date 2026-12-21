import { useTranslations } from 'next-intl';
import { cn } from '@repo/ui/lib/utils';
import TranslateBanner from '@/components/navigation/TranslateBanner';
import {
  AboutTile,
  AuthorsTile,
  BlogTile,
  OracleIndexTile,
  PopularWikisTile,
  SponsorBanner
} from '@/components/home/HomePageTiles';
import crowdin from '@/lib/locales/crowdin';
import { PencilRulerIcon, SearchIcon } from 'lucide-react';
import { Button } from '@repo/ui/components/button';
import { LocaleNavLink } from '@/components/navigation/link/LocaleNavLink';
import { ReactNode } from 'react';
import blog, { BlogPost } from '@/lib/blog';
import env from '@repo/shared/env';
import { featuredProjects, type FeaturedProject } from '@repo/service/server';
import { DEFAULT_LOCALE, WIKI_DOCS_URL } from '@repo/shared/constants';
import { Metadata } from 'next';
import { LocaleRouteParams } from '@repo/shared/types/routes';
import { pageMetadata } from '@/lib/seo';

export const dynamic = 'force-static';
export const revalidate = 1209600; // 60 * 60 * 24 * 14

export async function generateMetadata(props: { params: Promise<LocaleRouteParams> }): Promise<Metadata> {
  const { locale } = await props.params;
  return pageMetadata({ locale, path: (prefix) => `/${prefix}` });
}

function Hero() {
  const t = useTranslations('HomePage');

  return (
    <section className="flex flex-col items-center gap-4 py-8 text-center">
      <h1 className="flex flex-col items-center gap-3 text-lg text-secondary">
        {t.rich('title', {
          highlight: (chunks: ReactNode) => (
            <span
              className={cn(
                'bg-clip-text text-4xl font-bold text-transparent sm:text-5xl',
                'bg-linear-to-b from-blue-600 to-cyan-500',
                'dark:from-blue-500 dark:to-cyan-400'
              )}
            >
              {chunks}
            </span>
          )
        })}
      </h1>

      <p className="text-base text-secondary sm:text-lg">{t('subtitle')}</p>

      <div className="mt-2 flex flex-row flex-wrap justify-center gap-3">
        <Button asChild className="gap-2 border-none bg-contrast text-white hover:bg-contrast-hover">
          <LocaleNavLink href="/browse">
            <SearchIcon className="size-4" />
            {t('browse')}
          </LocaleNavLink>
        </Button>
        <Button asChild variant="outline" className="gap-2">
          <a href={WIKI_DOCS_URL}>
            <PencilRulerIcon className="size-4" />
            {t('guide')}
          </a>
        </Button>
      </div>
    </section>
  );
}

function HomePageContent({ projects, blogPosts }: { projects: FeaturedProject[]; blogPosts: BlogPost[] }) {
  return (
    <main className="mx-auto mb-4 flex w-full max-w-6xl flex-col gap-3 px-4 sm:px-6">
      <Hero />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <PopularWikisTile projects={projects} className="lg:col-span-3" />

        <OracleIndexTile className="lg:col-span-3" />

        <BlogTile blogPosts={blogPosts} className="lg:col-span-2" />
        <AuthorsTile />

        <AboutTile className="lg:col-span-3" />
      </div>

      <SponsorBanner />
    </main>
  );
}

export default async function Home(props: { params: Promise<{ locale: string }> }) {
  const params = await props.params;

  const projects = await featuredProjects.getFeaturedProjects();
  const blogPosts = (await blog.getAllPosts()).slice(0, 3);
  const showBanner =
    params.locale !== DEFAULT_LOCALE && (await crowdin.getCrowdinTranslationStatus(params.locale)) < 50;

  return (
    <>
      {showBanner && env.getCrowdinUrl() && (
        <div className="page-wrapper-base page-wrapper mx-auto mt-5 w-full max-w-5xl px-5">
          <TranslateBanner locale={params.locale} />
        </div>
      )}

      <div
        className={cn(
          showBanner && 'pt-0!',
          'page-wrapper-base page-wrapper sm:page-wrapper-ext flex min-h-screen flex-1 sm:mx-2'
        )}
      >
        <HomePageContent projects={projects} blogPosts={blogPosts} />
      </div>
    </>
  );
}
