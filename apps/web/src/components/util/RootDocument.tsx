import { ReactNode } from 'react';
import { Inter } from 'next/font/google';
import { cn } from '@repo/ui/lib/utils';
import NavProgressBar from '@repo/ui/navigation/NavProgressBar';
import AppearanceSync from '@/components/navigation/appearance/AppearanceSync';
import AppearanceScript from '@/components/navigation/appearance/AppearanceScript';
import { DEFAULT_LOCALE_INTERNAL } from '@repo/shared/locales';
import { SITE_NAME } from '@/lib/seo';
import BodyScript from '@/components/util/placement/BodyScript';

interface HeadScript {
  inline?: string;
  src?: string;
  [k: string]: string | boolean | undefined;
}

const inter = Inter({ subsets: ['latin'] });

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  alternateName: ['Sinytra Wiki', 'MMW'],
  url: process.env.NEXT_PUBLIC_NEXT_APP_URL
};

export default function RootDocument({
  lang = DEFAULT_LOCALE_INTERNAL,
  children
}: {
  lang?: string;
  children: ReactNode;
}) {
  const scripts: HeadScript[] = JSON.parse(process.env.HEAD_SCRIPTS || '[]');

  return (
    <html lang={lang} data-theme="dark" className="cc--darkmode" suppressHydrationWarning>
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <link rel="describedby" href="/llms.txt" />
        <AppearanceScript />
        {scripts
          .filter((s) => s.inline)
          .map(({ inline, ...attrs }, i) => (
            <script key={i} {...attrs} dangerouslySetInnerHTML={{ __html: inline! }} />
          ))}
      </head>
      <body className={cn(inter.className, 'flex min-h-screen flex-col bg-primary text-primary')}>
        <AppearanceSync />
        <NavProgressBar>{children}</NavProgressBar>
        {scripts
          .filter((s) => s.src)
          .map(({ inline: _inline, ...attrs }, i) => (
            <BodyScript key={i} {...attrs} />
          ))}
      </body>
    </html>
  );
}
