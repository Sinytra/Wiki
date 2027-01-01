'use client';

import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { usePlacementScriptBlocked } from '@/lib/placements';
import { useLoggedIn } from '@/lib/loggedIn';

type Props = {
  id: string;
  width?: number;
  height?: number;
  className?: string;
  options?: Record<string, unknown>;
  fallback?: ReactNode;
};

type HolderProps = Pick<Props, 'id' | 'height' | 'options'> & { onBlocked: () => void };
type Result = DocumentEventMap['nitroAds.adResult'];

function PlacementHolder({ id, height, options, onBlocked }: HolderProps) {
  const created = useRef(false);

  useEffect(() => {
    const onResult = ({ detail }: Result) => {
      if (detail.id === id && detail.status === 'blocked') {
        onBlocked();
      }
    };

    document.addEventListener('nitroAds.adResult', onResult);
    return () => document.removeEventListener('nitroAds.adResult', onResult);
  }, [id, onBlocked]);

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

function EnabledPlacementSlot({ id, width, height, className, options, fallback }: Props) {
  const { mediaQuery, ...nitroOptions } = options ?? {};
  const query = typeof mediaQuery === 'string' ? mediaQuery : undefined;

  const [active, setActive] = useState(!query);
  const [requestBlocked, setRequestBlocked] = useState(false);

  const loggedIn = useLoggedIn();
  const blocked = usePlacementScriptBlocked();
  const showFallback = fallback != null && (blocked || requestBlocked);
  const onBlocked = useCallback(() => setRequestBlocked(true), []);

  useEffect(() => {
    if (!query) return;

    const media = window.matchMedia(query);
    const update = () => setActive(media.matches);
    update();

    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);

  if (loggedIn) {
    return null;
  }

  return (
    <div style={{ width, height }} className={className}>
      {loggedIn === false &&
        active &&
        (showFallback ? (
          fallback
        ) : (
          <PlacementHolder id={id} height={height} options={nitroOptions} onBlocked={onBlocked} />
        ))}
    </div>
  );
}
