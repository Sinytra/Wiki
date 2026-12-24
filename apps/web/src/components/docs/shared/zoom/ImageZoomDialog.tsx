'use client';

import { MouseEvent, SyntheticEvent, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ExternalLinkIcon, ImageIcon, XIcon } from 'lucide-react';
import {
  Dialog,
  DialogClose,
  DialogContentPrimitive,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle
} from '@repo/ui/components/dialog';
import { cn } from '@repo/ui/lib/utils';

interface ImageSize {
  width: number;
  height: number;
}

export interface ZoomedImage {
  src: string;
  fileName: string | null;
  alt: string | null;
  size: ImageSize | null;
  sharp: boolean;
}

export default function ImageZoomDialog({
  image,
  open,
  onOpenChange
}: {
  image: ZoomedImage;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const PANEL_ATTRIBUTE = 'data-zoom-panel';
  const t = useTranslations('ImageZoom');
  const fileName = image.fileName ?? t('unnamed');
  const [loaded, setLoaded] = useState<{ src: string; size: ImageSize } | null>(null);
  const size = image.size ?? (loaded?.src === image.src ? loaded.size : null);

  const onImageLoad = (event: SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth, naturalHeight } = event.currentTarget;
    setLoaded({ src: image.src, size: { width: naturalWidth, height: naturalHeight } });
  };

  const onContentClick = (event: MouseEvent<HTMLDivElement>) => {
    if (!(event.target as Element).closest(`[${PANEL_ATTRIBUTE}]`)) {
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay className="animate-none! bg-black/90" />
        <DialogContentPrimitive
          data-image-zoom=""
          className={cn(
            'fixed inset-0 z-50 flex flex-col items-center justify-center overflow-y-auto p-4 outline-hidden',
            'sm:p-8'
          )}
          onClick={onContentClick}
        >
          <DialogClose
            {...{ [PANEL_ATTRIBUTE]: '' }}
            className={cn(
              'fixed top-4 right-4 flex size-9 items-center justify-center rounded-sm bg-primary/50',
              'text-secondary-alt shadow-lg outline-hidden hover:text-primary'
            )}
          >
            <XIcon className="size-5" />
          </DialogClose>

          <figure
            className={cn(
              'm-0 flex h-screen max-w-full min-w-[min(22rem,100%)]',
              'flex-col items-center justify-between gap-4 overflow-hidden shadow-2xl'
            )}
          >
            <div className="flex min-h-0 max-w-full flex-1 items-center justify-center bg-transparent">
              <img
                {...{ [PANEL_ATTRIBUTE]: '' }}
                src={image.src}
                alt={image.alt ?? ''}
                onLoad={onImageLoad}
                className={cn(
                  'block h-auto max-h-full w-auto max-w-full object-contain',
                  image.sharp && 'sharpRendering'
                )}
              />
            </div>

            <figcaption
              {...{ [PANEL_ATTRIBUTE]: '' }}
              className={cn(
                'flex w-fit min-w-full shrink-0 flex-col gap-3 rounded-sm border border-tertiary bg-primary-alt px-4 py-3',
                'max-h-[max(40%,8rem)] sm:max-w-2xl sm:min-w-xl'
              )}
            >
              <div className="flex shrink-0 items-center gap-2.5">
                <ImageIcon className="size-4 shrink-0 icon-secondary" />
                <DialogTitle className="min-w-0 flex-1 truncate text-sm font-medium" title={fileName}>
                  {fileName}
                </DialogTitle>
                <a
                  href={image.src}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={t('open_original')}
                  className={cn(
                    '-mr-1 shrink-0 rounded-sm p-1 text-secondary outline-hidden',
                    'hover:bg-hover-soft hover:text-primary'
                  )}
                >
                  <ExternalLinkIcon className="size-4" />
                </a>
              </div>

              {image.alt && (
                <DialogDescription className="min-h-0 overflow-y-auto text-sm wrap-break-word text-secondary">
                  {image.alt}
                </DialogDescription>
              )}

              <div className="flex shrink-0 flex-row flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-secondary">
                <span>{size ? t('dimensions', { ...size }) : '\u00a0'}</span>
              </div>
            </figcaption>
          </figure>
        </DialogContentPrimitive>
      </DialogPortal>
    </Dialog>
  );
}
