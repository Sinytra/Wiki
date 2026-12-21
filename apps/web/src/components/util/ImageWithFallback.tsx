import { ComponentPropsWithoutRef, type ComponentType, HTMLAttributes, ReactNode } from 'react';
import { BoxIcon } from 'lucide-react';
import { cn } from '@repo/ui/lib/utils';
import ImageWithFallbackImage from '@/components/util/ImageWithFallbackImage';

type Props = Omit<ComponentPropsWithoutRef<'img'>, 'src' | 'alt'> & {
  wrapper?: HTMLAttributes<HTMLDivElement>;
  src: string | undefined | null;
  alt?: string;
  strokeWidth?: number;
  fallback?: ReactNode;
  fbIcon?: ComponentType<{
    className?: string;
    width?: number | string;
    height?: number | string;
    strokeWidth?: number;
  }>;
  fbWidth?: number;
  fbHeight?: number;
  fixedSize?: boolean;
};

export default function ImageWithFallback({
  src,
  alt,
  width,
  height,
  fbWidth,
  fbHeight,
  className,
  title,
  strokeWidth = 1,
  fixedSize,
  wrapper,
  fbIcon: FallbackIcon = BoxIcon,
  fallback: Fallback = (
    <FallbackIcon
      strokeWidth={strokeWidth}
      className={cn(className, 'text-secondary opacity-20')}
      width={fbWidth || width || 32}
      height={fbHeight || height || 32}
    />
  ),
  ...rest
}: Props) {
  return (
    <span
      title={title}
      style={fixedSize ? { width: `${width}px`, height: `${height}px` } : undefined}
      {...wrapper}
      className={cn('shrink-0 overflow-hidden', wrapper?.className)}
    >
      {src ? (
        <ImageWithFallbackImage
          src={src}
          alt={alt}
          width={width}
          height={height}
          className={className}
          fallback={Fallback}
          {...rest}
        />
      ) : (
        Fallback
      )}
    </span>
  );
}
