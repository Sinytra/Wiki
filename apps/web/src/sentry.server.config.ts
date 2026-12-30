import * as Sentry from '@sentry/nextjs';
import { dataCollection } from './sentry.shared.config';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

  tracesSampleRate: 0.1,

  dataCollection,

  debug: false
});
