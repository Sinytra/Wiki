import RotatingItemDisplaySlot from '@/components/docs/shared/game/RotatingItemDisplaySlot';
import { getResolvedItemLink } from '@repo/shared/gameContent';
import { cn } from '@repo/ui/lib/utils';
import { DisplayItem, ProjectContext } from '@repo/shared/types/service';
import { NavLink } from '@/components/navigation/link/NavLink';
import resourceLocation from '@repo/shared/resourceLocation';

export default function RecipeIngredientDisplay({
  tag,
  count,
  item,
  ctx
}: {
  tag: string | null;
  count: number;
  item: DisplayItem;
  ctx: ProjectContext;
}) {
  const href = getResolvedItemLink(ctx, item);
  const content = (
    <>
      <div className="mx-1">
        <RotatingItemDisplaySlot noTooltip noLink src={[item]} tag={tag} />
      </div>
      <span className={cn('font-medium text-ellipsis text-primary-alt', href && 'underline')}>
        {item.name || (
          <span className="block max-w-[8rem] overflow-hidden text-ellipsis">
            {resourceLocation.extractPath(item.id)}
          </span>
        )}
      </span>
    </>
  );

  return (
    <div className="inline-flex items-center">
      <span>{count}x</span>
      {href != null ? (
        <NavLink href={href} className="inline-flex items-center">
          {content}
        </NavLink>
      ) : (
        <div className="inline-flex items-center">{content}</div>
      )}
    </div>
  );
}
