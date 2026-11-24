'use client';

import { useEffect, useRef } from 'react';

export default function DoNotSellLink({ className }: { className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const addLink = () => {
      if (ref.current && !ref.current.hasChildNodes()) {
        window.__uspapi?.('addLink', 1);
      }
    };

    addLink();
    document.addEventListener('nitroAds.loaded', addLink);
    return () => document.removeEventListener('nitroAds.loaded', addLink);
  }, []);

  return <span ref={ref} data-ccpa-link="1" className={className} suppressHydrationWarning />;
}
