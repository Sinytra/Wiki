import { captureRouterTransitionStart, init, thirdPartyErrorFilterIntegration } from '@sentry/nextjs';
import { dataCollection } from './sentry.shared.config';

async function initPostHog() {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) {
    return;
  }

  const { default: posthog } = await import('posthog-js');
  posthog.init(key, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
    defaults: '2025-05-24',
    rageclick: false,
    capture_pageleave: false,
    capture_exceptions: false
  });
}

void initPostHog();

init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

  integrations: [
    thirdPartyErrorFilterIntegration({
      filterKeys: ['moddedwiki'],
      behaviour: 'drop-error-if-exclusively-contains-third-party-frames'
    })
  ],

  denyUrls: [/^chrome-extension:\/\//i, /^moz-extension:\/\//i, /^safari-(web-)?extension:\/\//i],
  ignoreErrors: [/\bGM[._]\w+/],

  tracesSampleRate: 0.1,

  dataCollection: { ...dataCollection, cookies: false },

  debug: false
});

export const onRouterTransitionStart = captureRouterTransitionStart;
