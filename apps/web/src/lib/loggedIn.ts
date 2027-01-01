import { useSyncExternalStore } from 'react';
import Cookies from 'js-cookie';
import { LOGGED_IN_COOKIE } from '@/lib/cookies';

const EXPIRY_DAYS = 30;

export function setLoggedIn() {
  Cookies.set(LOGGED_IN_COOKIE, 'true', { expires: EXPIRY_DAYS, sameSite: 'lax' });
}

export function useLoggedIn(): boolean | undefined {
  return useSyncExternalStore(
    () => () => {},
    () => Cookies.get(LOGGED_IN_COOKIE) != null,
    () => undefined
  );
}
