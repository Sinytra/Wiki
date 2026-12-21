'use client';

import {
  ComponentPropsWithoutRef,
  type ComponentType,
  HTMLAttributes,
  ReactNode,
  useEffect,
  useRef,
  useState
} from 'react';
import { BoxIcon } from 'lucide-react';
import { cn } from '@repo/ui/lib/utils';

type Props = Omit<ComponentPropsWithoutRef<'img'>, 'src' | 'alt'> & {
  wrapper?: HTMLAttributes<HTMLSpanElement>;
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
  const imgRef = useRef<HTMLImageElement>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = src != null && failedSrc === src;

  useEffect(() => {
    const img = imgRef.current;
    if (src && img?.complete && img.naturalWidth === 0) {
      setFailedSrc(src);
    }
  }, [src]);

  return (
    <span
      title={title}
      style={fixedSize ? { width: `${width}px`, height: `${height}px` } : undefined}
      {...wrapper}
      className={cn('shrink-0 overflow-hidden', wrapper?.className)}
    >
      {src && !failed ? (
        <img
          ref={imgRef}
          src={src}
          alt={alt || ''}
          width={width}
          height={height}
          className={className}
          loading="lazy"
          decoding="async"
          onError={() => setFailedSrc(src)}
          {...rest}
        />
      ) : (
        Fallback
      )}
    </span>
  );
}
