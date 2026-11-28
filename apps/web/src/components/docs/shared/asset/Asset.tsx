import type { HTMLAttributes, ImgHTMLAttributes } from 'react';
import AssetBase from '@/components/docs/shared/asset/AssetBase';
import AssetDisplay from '@/components/docs/shared/asset/AssetDisplay';
import { ProjectContext } from '@repo/shared/types/service';
import { zoomable } from '@/components/docs/shared/zoom/zoomable';

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & {
  ctx: ProjectContext | null;
  location: string;
  item?: boolean;
  itemSize?: boolean;
  noTitle?: boolean;
  wrapper?: HTMLAttributes<HTMLDivElement>;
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

export default async function Asset({ location, item, itemSize, width, height, ...props }: Props) {
  const noCtx = {
    width: itemSize ? 32 : width,
    height: itemSize ? 32 : height,
    ...props,
    ctx: undefined
  };
  return (
    <AssetBase
      display={({ asset }) => <AssetDisplay asset={asset} {...noCtx} />}
      location={location}
      item={item}
      {...props}
    />
  );
}
