'use client';

import { MouseEvent, ReactNode, useContext, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { MobileNavContext } from '@/components/docs/side/MobileNavContext';
import { DATA_ZOOMABLE } from '@/components/docs/shared/zoom/zoomable';
import type { ZoomedImage } from '@/components/docs/shared/zoom/ImageZoomDialog';

const ImageZoomDialog = dynamic(() => import('@/components/docs/shared/zoom/ImageZoomDialog'), { ssr: false });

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
  const shownSrc = img.currentSrc || img.src;
  const src = img.dataset.zoomSrc || shownSrc;
  const isThumbnail = src !== shownSrc;
  const fileName = img.dataset.fileName || getFileName(src);
  const alt = img.alt && img.alt !== fileName ? img.alt : null;

  return {
    src,
    fileName,
    alt,
    size: isThumbnail ? null : { width: img.naturalWidth, height: img.naturalHeight },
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
