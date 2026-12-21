import '../styles/globals.css';
import { ReactNode } from 'react';
import Header from '@/components/navigation/header';
import Footer from '@/components/navigation/Footer';
import ClientLocaleProvider from '@repo/ui/util/ClientLocaleProvider';
import SearchContextProvider from '@/components/navigation/search/SearchContext';
import MobileNavContextProvider from '@/components/docs/side/MobileNavContext';
import { Metadata } from 'next';
import { rootMetadata, SITE_NAME } from '@/lib/seo';
import RootDocument from '@/components/util/RootDocument';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  ...rootMetadata,
  title: 'Blog',
  description: `News about the ${SITE_NAME}.`,
  alternates: {
    canonical: '/blog'
  },
  openGraph: {
    ...rootMetadata.openGraph,
    siteName: SITE_NAME,
    type: 'website',
    url: '/blog'
  }
};

export default function BlogLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <RootDocument>
      <SearchContextProvider>
        <ClientLocaleProvider keys={[]}>
          <MobileNavContextProvider>
            <Header locale="en" minimal />

            <div className="page-wrapper-base mx-2 flex min-h-screen flex-1 pb-24">
              <div className="flex w-full flex-col items-center gap-4">
                <div className="prose w-full max-w-4xl px-2 md:px-0 dark:prose-invert prose-h2:border-b prose-h2:border-b-secondary prose-h2:pb-1">
                  {children}
                </div>
              </div>
            </div>

            <Footer />
          </MobileNavContextProvider>
        </ClientLocaleProvider>
      </SearchContextProvider>
    </RootDocument>
  );
}
