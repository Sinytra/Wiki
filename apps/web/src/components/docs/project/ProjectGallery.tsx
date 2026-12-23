import { useTranslations } from 'next-intl';
import { PlatformProjectImage } from '@repo/shared/platforms';
import ImageZoomProvider from '@/components/docs/shared/zoom/ImageZoomProvider';
import { zoomableThumbnail } from '@/components/docs/shared/zoom/zoomable';

export default function ProjectGallery({ images }: { images: PlatformProjectImage[] }) {
  const t = useTranslations('ProjectHomepage');

  return (
    <ImageZoomProvider>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {images.map((image) => {
          const title = image.title ?? t('gallery.image');
          const alt = image.description ?? title;
          return (
            <figure key={image.url} className="flex min-w-0 flex-col gap-1">
              <img
                src={image.thumbnail_url}
                alt={alt}
                loading="lazy"
                className="aspect-video w-full rounded-sm border border-tertiary object-cover"
                {...zoomableThumbnail(image.url, title)}
              />
              <figcaption title={alt} className="truncate text-sm text-secondary">
                {alt}
              </figcaption>
            </figure>
          );
        })}
      </div>
    </ImageZoomProvider>
  );
}
