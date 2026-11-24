import Header from '@/components/navigation/header';
import Footer from '@/components/navigation/Footer';
import { ReactNode } from 'react';
import { setContextLocale } from '@/lib/locales/routing';
import locales from '@repo/shared/locales';
import { Toaster } from '@repo/ui/components/sonner';
import SearchContextProvider from '@/components/navigation/search/SearchContext';
import MobileNavContextProvider from '@/components/docs/side/MobileNavContext';
import RootDocument from '@/components/util/RootDocument';
import ClientLocaleProvider from '@repo/ui/util/ClientLocaleProvider';

export async function generateStaticParams() {
  return locales.getLanguagePaths().map((locale) => ({ locale }));
}

type Params = Promise<{ locale: string }>;

export default async function LocaleLayout(props: { params: Params; children: ReactNode }) {
  const params = await props.params;
  const { children } = props;
  setContextLocale(params.locale);

  const isRTL = locales.isRTL(params.locale);
  const lang = locales.getForUrlParam(params.locale)?.internal;

  return (
    <RootDocument lang={lang}>
      <ClientLocaleProvider>
        <SearchContextProvider>
          <MobileNavContextProvider>
            <div className={isRTL ? 'rtl' : ''} dir={isRTL ? 'rtl' : ''}>
              <Header locale={params.locale} />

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
