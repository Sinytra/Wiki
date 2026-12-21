'use client';

import { useSyncExternalStore } from 'react';
import Cookies from 'js-cookie';
import cookies from '@/lib/cookies';

interface TcData {
  gdprApplies?: boolean;
  purpose?: {
    consents?: Record<string, boolean>;
  };
}

type TcfApi = (command: string, version: number, callback: (data: TcData, success: boolean) => void) => void;

declare global {
  interface Window {
    __tcfapi?: TcfApi;
    __tcfapi_queue?: unknown[][];
    __npcmp?: (command: string) => unknown;
  }
}

export interface ConsentState {
  required: boolean;
  cmpLoaded: boolean;
  customConsents: string[];
}

export const YOUTUBE_CONSENT_ID = 'youtube';

const CUSTOM_CONSENTS_COOKIE = 'ncmp-cc';

const SERVER_STATE: ConsentState = { required: true, cmpLoaded: false, customConsents: [] };

let state: ConsentState | null = null;
let watching = false;
const listeners = new Set<() => void>();

function readCustomConsents(): string[] {
  return Cookies.get(CUSTOM_CONSENTS_COOKIE)?.split(',').filter(Boolean) ?? [];
}

function getSnapshot(): ConsentState {
  if (!state) {
    state = {
      required: cookies.userRequiresCookieConsent(window.nitroAds?.geo),
      cmpLoaded: false,
      customConsents: readCustomConsents()
    };
  }
  return state;
}

function updateState(patch: Partial<ConsentState>) {
  state = { ...getSnapshot(), ...patch };
  listeners.forEach((listener) => listener());
}

function watchCmp() {
  window.__tcfapi ??= (...args) => {
    (window.__tcfapi_queue ??= []).push(args);
  };
  window.__tcfapi('addEventListener', 2, (data, success) => {
    if (!success) return;
    setTimeout(() =>
      updateState({
        required: data.gdprApplies ?? cookies.userRequiresCookieConsent(window.nitroAds?.geo),
        cmpLoaded: true,
        customConsents: readCustomConsents()
      })
    );
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!watching) {
    watching = true;
    watchCmp();
  }
  return () => {
    listeners.delete(listener);
  };
}

export function useConsent(): ConsentState {
  return useSyncExternalStore(subscribe, getSnapshot, () => SERVER_STATE);
}

export function hasConsent(consent: ConsentState, customConsentId: string | undefined): boolean {
  return !consent.required || (!!customConsentId && consent.customConsents.includes(customConsentId));
}

export function showConsentPreferences() {
  window.__npcmp?.('showModal');
}
