import messages from '@/messages/en_US.json';

declare module 'next-intl' {
  interface AppConfig {
    Messages: typeof messages;
  }
}

declare global {
  interface DocumentEventMap {
    'nitroAds.adResult': CustomEvent<{ id: string; status: string }>;
  }

  interface Window {
    nitroAds?: {
      createAd: (id: string, options: object) => unknown;
      geo?: string;
      loaded?: boolean;
    };
    __npcmp_site?: object;
    __uspapi?: (command: string, version: number, callback?: (...args: unknown[]) => void) => void;
  }
}
