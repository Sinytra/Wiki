import { ReactNode } from 'react';
import DocsMarkdownContent from '@/components/docs/body/DocsMarkdownContent';
import ImageZoomProvider from '@/components/docs/shared/zoom/ImageZoomProvider';
import { cn } from '@repo/ui/lib/utils';

export default function HomepageSectionBody({ children }: { children: ReactNode }) {
  return (
    <div
      className={cn(
        'contain-paint [&_article>:first-child]:mt-0! [&_article>:last-child]:mb-0!',
        '[&_h2]:text-xl! [&_h2>svg]:mr-2 [&_h2>svg]:inline-block [&_h2>svg]:size-5 [&_h2>svg]:align-[-0.15em]'
      )}
    >
      <ImageZoomProvider>
        <DocsMarkdownContent>{children}</DocsMarkdownContent>
      </ImageZoomProvider>
    </div>
  );
}
