'use client';

import Script, { ScriptProps } from 'next/script';
import { onPlacementScriptError, onPlacementScriptLoad } from '@/lib/placements';

export default function BodyScript(props: ScriptProps) {
  return (
    <Script strategy="afterInteractive" {...props} onLoad={onPlacementScriptLoad} onError={onPlacementScriptError} />
  );
}
