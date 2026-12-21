import { ItemProperties, PageLinks, ProjectContentContext } from '@repo/shared/types/service';
import { ResolvedItemProperties, resolveItemProperties } from '@/lib/project/game/properties';
import { RenderedResolvedProperty, SUPPORTED_PROPERTIES } from './ContentPropertyValue';
import ContentPropertyKey from './ContentPropertyKey';

interface Props {
  ctx: ProjectContentContext;
  links: PageLinks;
  properties: ItemProperties;
  providedProps: ResolvedItemProperties;
}

export default function ContentProperties({ properties, providedProps, ctx, links }: Props) {
  const order = Object.keys(SUPPORTED_PROPERTIES);

  const resolvedProps = {
    ...resolveItemProperties(properties),
    ...providedProps
  };

  return (
    <div className="w-full">
      <table className="mb-0! table w-full table-fixed">
        <tbody>
          {Object.entries(resolvedProps)
            .filter(([_, prop]) => prop.type === 'group' || prop.value != null)
            .sort(([a, aProp], [b, bProp]) => {
              const orderA = aProp.order ?? 0;
              const orderB = bProp.order ?? 0;
              if (orderA !== orderB) return orderA - orderB;

              const primaryA = order.indexOf(a);
              const primaryB = order.indexOf(b);
              if (primaryA !== primaryB) return primaryA - primaryB;

              return a.localeCompare(b);
            })
            .map(([key, prop]) => {
              const type = SUPPORTED_PROPERTIES[key] || 'literal';
              const propType = typeof type === 'string' ? type : type.type;

              return (
                <tr key={key}>
                  <td className="table-padding-sm-y border-r-0 border-b-0 border-l-0 text-sm font-medium wrap-break-word">
                    <ContentPropertyKey name={key} type={type} ctx={ctx} links={links} />
                  </td>
                  <td className={'table-padding-sm border-r-0 border-b-0 border-l-0 text-sm'}>
                    <RenderedResolvedProperty name={key} type={propType} property={prop} ctx={ctx} />
                  </td>
                </tr>
              );
            })}
        </tbody>
      </table>
    </div>
  );
}
