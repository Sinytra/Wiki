import PageLink from '@/components/docs/PageLink';
import { ComponentPropsWithoutRef } from 'react';
import { ProjectContext } from '@repo/shared/types/service';
import { LocaleLink } from '@repo/shared/navigation';
import { getDocsLink } from '@repo/shared/gameContent';

type LinkProps = Omit<ComponentPropsWithoutRef<typeof LocaleLink>, 'href'> & {
  path: string;
  ctx: ProjectContext;
};

export default function DocsLink(ctx: ProjectContext, props: Omit<LinkProps, 'ctx'>) {
  const link = getDocsLink(props.path, ctx);
  return <PageLink {...props} href={link} />;
}
