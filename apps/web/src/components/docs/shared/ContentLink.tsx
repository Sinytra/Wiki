import PageLink from '@/components/docs/PageLink';
import { getItemLink } from '@/lib/project/game/itemLink';
import { ComponentPropsWithoutRef } from 'react';
import { ProjectContext } from '@repo/shared/types/service';
import { DEFAULT_DOCS_VERSION, DEFAULT_LOCALE } from '@repo/shared/constants';
import { LocaleLink } from '@repo/shared/navigation';

type LinkProps = ComponentPropsWithoutRef<typeof LocaleLink> & {
  id: string;
  ctx: ProjectContext;
};

export default async function ContentLink(ctx: ProjectContext, props: Omit<LinkProps, 'ctx'>) {
  const link = await getItemLink(props.id, {
    ...ctx,
    version: ctx.version || DEFAULT_DOCS_VERSION,
    locale: ctx.locale || DEFAULT_LOCALE
  });

  return <PageLink {...props} href={link ?? ''} />;
}
