import type { HTMLAttributes, ImgHTMLAttributes } from 'react';
import AssetDisplay from '@/components/docs/shared/asset/AssetDisplay';
import service from '@/lib/service';
import { ProjectContext } from '@repo/shared/types/service';
import { zoomable } from '@/components/docs/shared/zoom/zoomable';

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & {
  ctx: ProjectContext | null;
  location: string;
  item?: boolean;
  itemSize?: boolean;
  noTitle?: boolean;
  wrapper?: HTMLAttributes<HTMLSpanElement>;
};

export async function BindableAsset(ctx: ProjectContext | null, props: Omit<Props, 'ctx'>) {
  return Asset({
    width: 32,
    height: 32,
    ...props,
    ...zoomable(props.location),
    ctx
  });
}

export default async function Asset({ ctx, location, item, itemSize, width, height, ...props }: Props) {
  const asset = item ? await service.assets.getItem(location, ctx) : await service.assets.get(location, ctx);
  if (!asset) {
    return <span className="bg-secondary p-0.5">{location}</span>;
  }

  return (
    <AssetDisplay asset={asset} item={item} width={itemSize ? 32 : width} height={itemSize ? 32 : height} {...props} />
  );
}
