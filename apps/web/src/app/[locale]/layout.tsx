import '../styles/globals.css';
import Header from '@/components/navigation/header';
import Footer from '@/components/navigation/Footer';
import { ReactNode } from 'react';
import locales, { DEFAULT_LOCALE_CODE } from '@repo/shared/locales';
import { Toaster } from '@repo/ui/components/sonner';
import SearchContextProvider from '@/components/navigation/search/SearchContext';
import MobileNavContextProvider from '@/components/docs/side/MobileNavContext';
import RootDocument from '@/components/util/RootDocument';
import ClientLocaleProvider from '@repo/ui/util/ClientLocaleProvider';
import { locale as rootLocale } from 'next/root-params';
import { rootMetadata } from '@/lib/seo';

export const metadata = rootMetadata;

export async function generateStaticParams() {
  return locales.getLanguagePaths().map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children }: { children: ReactNode }) {
  const locale = (await rootLocale()) ?? locales.getForCode(DEFAULT_LOCALE_CODE)!.prefix;

  const isRTL = locales.isRTL(locale);
  const lang = locales.getForUrlParam(locale)?.internal;

  return (
    <RootDocument lang={lang}>
      <ClientLocaleProvider>
        <SearchContextProvider>
          <MobileNavContextProvider>
            <div className={isRTL ? 'rtl' : ''} dir={isRTL ? 'rtl' : ''}>
              <Header locale={locale} />

              <div>{children}</div>

              <Footer />
            </div>
            {/* TODO Font size */}
            <Toaster
              toastOptions={{
                style: {
                  background: 'var(--background-color-primary-alt)',
                  fontStyle: 'var(--text-sm)'
                }
              }}
            />
          </MobileNavContextProvider>
        </SearchContextProvider>
      </ClientLocaleProvider>
    </RootDocument>
  );
}
