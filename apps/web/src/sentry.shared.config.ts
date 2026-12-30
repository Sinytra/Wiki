import type { init } from '@sentry/nextjs';

type DataCollection = NonNullable<NonNullable<Parameters<typeof init>[0]>['dataCollection']>;

const filtered = { deny: ['forwarded', '-ip', 'remote-', 'via', '-user'] };

export const dataCollection: DataCollection = {
  userInfo: false,
  cookies: filtered,
  httpHeaders: {
    request: filtered,
    response: filtered
  },
  httpBodies: [],
  urlQueryParams: filtered,
  genAI: { inputs: false, outputs: false },
  databaseQueryData: false,
  queues: false,
  graphQL: { document: true, variables: false },
  frameContextLines: 7
};
