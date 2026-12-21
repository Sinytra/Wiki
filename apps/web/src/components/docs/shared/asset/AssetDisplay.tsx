import { AssetLocation } from '@repo/shared/assets';
import { HTMLAttributes, ImgHTMLAttributes } from 'react';
import resourceLocation from '@repo/shared/resourceLocation';
import { cn } from '@repo/ui/lib/utils';
import ImageWithFallback from '@/components/util/ImageWithFallback';

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & {
  asset: AssetLocation;
  item?: boolean;
  noTitle?: boolean;
  wrapper?: HTMLAttributes<HTMLSpanElement>;
};

function parseNum(num: string | number | undefined) {
  if (typeof num === 'string') {
    const parsed = Number(num);
    if (!Number.isNaN(parsed)) {
      return parsed;
    }
  }
  return num;
}

export default function AssetDisplay({
  asset,
  item,
  width,
  height,
  alt,
  title,
  noTitle,
  className,
  wrapper,
  ...props
}: Props) {
  const parsedWidth = parseNum(width);
  const parsedHeight = parseNum(height);
  const resolvedWidth = item ? (parsedWidth ?? 32) : parsedWidth;
  const resolvedHeight = item ? (parsedHeight ?? 32) : parsedHeight;
  const resolvedAlt = alt || resourceLocation.toDisplayString(asset.id);
  const resolvedTitle = noTitle ? undefined : title || resourceLocation.parse(asset.id)?.path;

  const itemFallback = item ? (
    <img src="/static/missing_item.png" width={resolvedWidth} height={resolvedHeight} alt={resolvedAlt} />
  ) : undefined;

  const wrapperStyle =
    item && typeof resolvedWidth === 'number' && typeof resolvedHeight === 'number'
      ? { width: resolvedWidth, height: resolvedHeight, ...wrapper?.style }
      : wrapper?.style;

  return (
    <ImageWithFallback
      width={resolvedWidth}
      height={resolvedHeight}
      src={asset.src}
      alt={resolvedAlt}
      title={resolvedTitle}
      strokeWidth={1.5}
      className={item ? undefined : className}
      wrapper={{
        ...wrapper,
        style: wrapperStyle,
        className: item
          ? cn('inline-block overflow-hidden', className, wrapper?.className)
          : cn('sharpRendering inline', wrapper?.className)
      }}
      fallback={itemFallback}
      {...(item ? { loading: 'eager' as const } : {})}
      {...props}
    />
  );
}
