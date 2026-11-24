import messages from '@/messages/en_US.json';

declare module 'next-intl' {
  interface AppConfig {
    Messages: typeof messages;
  }
}

declare global {
  interface Window {
    nitroAds?: {
      createAd: (id: string, options: object) => unknown;
      geo?: string;
    };
    __uspapi?: (command: string, version: number, callback?: (...args: unknown[]) => void) => void;
  }
}
