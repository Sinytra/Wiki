'use client';

import { createToggleContext } from '@/components/dashboard/dev/ToggleContext';

export interface DevSidebarContextState {
  connected: boolean;
  setConnected: (open: boolean) => void;
}

const { Context, Provider } = createToggleContext<DevSidebarContextState>((connected, setConnected) => ({
  connected,
  setConnected
}));

export const DevProjectSidebarContext = Context;
export default Provider;
