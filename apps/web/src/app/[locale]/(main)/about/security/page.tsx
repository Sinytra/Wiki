import MarkdownPage from '@/components/about/MarkdownPage';
import Content from './content.mdx';
import { Metadata } from 'next';
import { LocaleRouteParams } from '@repo/shared/types/routes';
import { metaDocsMetadata } from '@/components/about/MetaDocsPage';

export async function generateMetadata(props: { params: Promise<LocaleRouteParams> }): Promise<Metadata> {
  const { locale } = await props.params;

  return metaDocsMetadata('security', locale);
}

export default function SecurityPage() {
  return <MarkdownPage content={Content} />;
}
