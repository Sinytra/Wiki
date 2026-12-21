'use client';

import { ComponentPropsWithoutRef, ReactNode, useState } from 'react';

type Props = Omit<ComponentPropsWithoutRef<'img'>, 'src' | 'alt'> & {
  src: string;
  alt?: string;
  fallback: ReactNode;
};

export default function ImageWithFallbackImage({ src, alt, fallback, ...rest }: Props) {
  const [error, setError] = useState(false);

  if (error) {
    return <>{fallback}</>;
  }

  return <img src={src} alt={alt || ''} loading="lazy" decoding="async" onError={() => setError(true)} {...rest} />;
}
