import MetaDocsPage, { metaDocsMetadata } from '@/components/about/MetaDocsPage';
import { Metadata } from 'next';
import { LocaleRouteParams } from '@repo/shared/types/routes';

export async function generateMetadata(props: { params: Promise<LocaleRouteParams> }): Promise<Metadata> {
  const { locale } = await props.params;

  return metaDocsMetadata('about', locale);
}

export default async function AboutPage(props: { params: Promise<LocaleRouteParams> }) {
  const params = await props.params;

  return <MetaDocsPage name="about" locale={params.locale} />;
}
