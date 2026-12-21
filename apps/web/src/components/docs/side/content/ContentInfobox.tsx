import { ItemProperties, PageLinks, ProjectContentContext } from '@repo/shared/types/service';
import { Frontmatter, Infobox, ProjectData } from '@sinytra/wiki-api-types';
import InfoboxTabs from './InfoboxTabs';
import InfoboxInvSlot from './InfoboxInvSlot';
import ContentProperties from '@/components/docs/side/content/ContentProperties';
import { ResolvedItemProperties } from '@/lib/project/game/properties';
import PageLink from '@/components/docs/PageLink';
import navigation from '@/lib/discovery/navigation';
import MarkdownPropertyValue from './MarkdownPropertyValue';

export interface Props {
  project: ProjectData;
  frontmatter: Frontmatter;
  metadata: Infobox;
  ctx: ProjectContentContext;
  links: PageLinks;
  properties?: ItemProperties | null;
}

export default async function ContentInfobox({ project, frontmatter, metadata, ctx, links, properties }: Props) {
  const providedProps: ResolvedItemProperties = {
    source_mod: {
      type: 'single',
      value: <PageLink href={navigation.getProjectLink(project.id)}>{project.name}</PageLink>
    }
  };
  if (frontmatter.type != null) {
    providedProps['type'] = {
      type: 'single',
      value: frontmatter.type
    };
  }
  if (frontmatter.id?.[0] && frontmatter.id.length === 1 && !properties?.['id']) {
    providedProps['id'] = {
      type: 'single',
      value: frontmatter.id[0]
    };
  }
  if (frontmatter.custom) {
    Object.entries(frontmatter.custom).forEach(([key, value]) => {
      providedProps[key] = {
        type: 'single',
        value: <MarkdownPropertyValue text={value} ctx={ctx} links={links} />,
        order: 999
      };
    });
  }

  return (
    <div className="border border-tertiary">
      {/* Box title */}
      <div className="space-y-1 bg-secondary py-2">
        {metadata.title && <div className="text-center text-lg font-semibold text-primary">{metadata.title}</div>}
      </div>

      <div className="flex flex-col gap-2 p-1">
        {/* Tabs */}
        {metadata.tabs && <InfoboxTabs tabs={metadata.tabs} ctx={ctx} />}

        {/* Inventory */}
        {metadata.inventory && metadata.inventory.length > 0 && (
          <div className="mx-auto flex flex-row flex-wrap justify-center p-1 text-center">
            {metadata.inventory.map((item, i) => (
              <InfoboxInvSlot key={i} item={item} properties={properties} ctx={ctx} />
            ))}
          </div>
        )}
      </div>

      {/* Item Properties */}
      {properties != null && (
        <ContentProperties properties={properties} providedProps={providedProps} ctx={ctx} links={links} />
      )}
    </div>
  );
}
