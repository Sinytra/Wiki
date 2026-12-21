import { PageLinks, ProjectContentContext } from '@repo/shared/types/service';
import { useTranslations } from 'next-intl';
import PageLink from '@/components/docs/PageLink';
import MarkdownPropertyValue from '@/components/docs/side/content/MarkdownPropertyValue';
import type { ItemProperty, PropertyType } from './ContentPropertyValue';
import type { ReactNode } from 'react';

export default function ContentPropertyKey({
  type,
  name,
  ctx,
  links
}: {
  type: ItemProperty | PropertyType;
  name: string;
  ctx: ProjectContentContext;
  links: PageLinks;
}) {
  const t = useTranslations('ContentProperties');

  const link = typeof type === 'string' ? null : type.link;
  const Wrapper = ({ children }: { children: ReactNode }) => (link ? <PageLink href={link}>{children}</PageLink> : children);

  return (
    <Wrapper>
      {/*@ts-expect-error has message*/}
      {t.has(`properties.${name}`) ? (
        /*@ts-expect-error has message*/
        t(`properties.${name}`)
      ) : (
        <MarkdownPropertyValue text={name} ctx={ctx} links={links} />
      )}
    </Wrapper>
  );
}
