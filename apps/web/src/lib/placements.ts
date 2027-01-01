import { useSyncExternalStore } from 'react';

type Listener = () => void;

const listeners = new Set<Listener>();
let scriptBlocked = false;

function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function setScriptBlocked(blocked: boolean) {
  scriptBlocked = blocked;
  listeners.forEach((listener) => listener());
}

export function onPlacementScriptError() {
  setScriptBlocked(true);
}

export function onPlacementScriptLoad() {
  if (window.__npcmp_site || window.nitroAds?.loaded) return;

  document.addEventListener('nitroAds.loaded', () => setScriptBlocked(false), { once: true });
  setScriptBlocked(true);
}

export function usePlacementScriptBlocked() {
  return useSyncExternalStore(
    subscribe,
    () => scriptBlocked,
    () => false
  );
}
