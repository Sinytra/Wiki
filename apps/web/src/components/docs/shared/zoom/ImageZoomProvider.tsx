'use client';

import { MouseEvent, ReactNode, useContext, useEffect, useState } from 'react';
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
import { MobileNavContext } from '@/components/docs/side/MobileNavContext';
import { DATA_ZOOMABLE } from '@/components/docs/shared/zoom/zoomable';

interface ZoomedImage {
  src: string;
  fileName: string | null;
  alt: string | null;
  width: number;
  height: number;
  sharp: boolean;
}

interface Props {
  children: ReactNode;
}

export default function ImageZoomProvider({ children }: Props) {
  const [image, setImage] = useState<ZoomedImage | null>(null);
  const [open, setOpen] = useState(false);
  const mobileNav = useContext(MobileNavContext);
  const setMobileNavHidden = mobileNav?.setHidden;

  useEffect(() => {
    if (!open || !setMobileNavHidden) {
      return;
    }
    setMobileNavHidden(true);
    return () => setMobileNavHidden(false);
  }, [open, setMobileNavHidden]);

  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    const target = getZoomableImage(event.target);
    if (target) {
      event.preventDefault();
      setImage(readImage(target));
      setOpen(true);
      mobileNav?.setOpen('none');
    }
  };

  return (
    <div data-zoom-root="" className="contents" onClick={onClick}>
      {children}
      {image && <ImageZoomDialog image={image} open={open} onOpenChange={setOpen} />}
    </div>
  );
}

function ImageZoomDialog({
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
              'flex-col items-center justify-between overflow-hidden shadow-2xl'
            )}
          >
            <div className="my-auto flex items-center justify-center bg-transparent">
              <img
                {...{ [PANEL_ATTRIBUTE]: '' }}
                src={image.src}
                alt={image.alt ?? ''}
                className={cn('block h-auto w-auto max-w-full', image.sharp && 'sharpRendering')}
              />
            </div>

            <figcaption
              {...{ [PANEL_ATTRIBUTE]: '' }}
              className={cn(
                'flex w-fit min-w-full flex-col gap-3 rounded-sm border border-tertiary bg-primary-alt px-4 py-3',
                'sm:min-w-xl'
              )}
            >
              <div className="flex items-center gap-2.5">
                <ImageIcon className="size-4 shrink-0 text-secondary" />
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
                <DialogDescription className="text-sm wrap-break-word text-secondary">{image.alt}</DialogDescription>
              )}

              <div className="flex flex-row flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-secondary">
                <span>{t('dimensions', { width: image.width, height: image.height })}</span>
              </div>
            </figcaption>
          </figure>
        </DialogContentPrimitive>
      </DialogPortal>
    </Dialog>
  );
}

function getZoomableImage(target: EventTarget): HTMLImageElement | null {
  if (!(target instanceof HTMLImageElement) || !target.hasAttribute(DATA_ZOOMABLE)) {
    return null;
  }
  if (target.closest('a, button') || !target.complete || target.naturalWidth === 0) {
    return null;
  }
  return target;
}

function readImage(img: HTMLImageElement): ZoomedImage {
  const src = img.currentSrc || img.src;
  const fileName = img.dataset.fileName || getFileName(src);
  const alt = img.alt && img.alt !== fileName ? img.alt : null;

  return {
    src,
    fileName,
    alt,
    width: img.naturalWidth,
    height: img.naturalHeight,
    sharp: img.closest('.sharpRendering') != null
  };
}

function getFileName(src: string): string | null {
  try {
    const url = new URL(src, window.location.href);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return null;
    }
    const name = url.pathname.split('/').filter(Boolean).pop();
    return name ? decodeURIComponent(name) : null;
  } catch {
    return null;
  }
}
