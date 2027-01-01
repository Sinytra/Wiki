'use client';

import { useEffect } from 'react';
import { setLoggedIn } from '@/lib/loggedIn';

export default function LoggedInMarker() {
  useEffect(setLoggedIn, []);

  return null;
}
