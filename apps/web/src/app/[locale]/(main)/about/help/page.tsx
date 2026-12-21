import MetaDocsPage, { metaDocsMetadata } from '@/components/about/MetaDocsPage';
import { LocaleRouteParams } from '@repo/shared/types/routes';
import { Metadata } from 'next';

export async function generateMetadata(props: { params: Promise<LocaleRouteParams> }): Promise<Metadata> {
  const { locale } = await props.params;

  return metaDocsMetadata('help', locale);
}

export default async function HelpPage(props: { params: Promise<LocaleRouteParams> }) {
  const params = await props.params;
  return <MetaDocsPage name="help" locale={params.locale} />;
}
