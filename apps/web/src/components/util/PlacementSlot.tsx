'use client';

import { useEffect, useRef, useState } from 'react';

type Props = { id: string; width?: number; height?: number; className?: string; options?: Record<string, unknown> };

function PlacementHolder({ id, height, options }: Pick<Props, 'id' | 'height' | 'options'>) {
  const created = useRef(false);

  useEffect(() => {
    if (created.current) return;
    created.current = true;
    window.nitroAds?.createAd(id, { height, ...options });
  }, [id]);

  return <div id={id} className="h-full" />;
}

export function PlacementSlot(props: Props) {
  const slots = process.env.NEXT_PUBLIC_ENABLED_SLOTS?.split(',');
  if (!slots?.includes(props.id)) {
    return null;
  }

  return <EnabledPlacementSlot {...props} />;
}

function EnabledPlacementSlot({ id, width, height, className, options }: Props) {
  const { mediaQuery, ...nitroOptions } = options ?? {};
  const query = typeof mediaQuery === 'string' ? mediaQuery : undefined;
  const [active, setActive] = useState(!query);

  useEffect(() => {
    if (!query) return;
    const media = window.matchMedia(query);
    const update = () => setActive(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);

  return (
    <div style={{ width, height }} className={className}>
      {active && <PlacementHolder id={id} height={height} options={nitroOptions} />}
    </div>
  );
}
