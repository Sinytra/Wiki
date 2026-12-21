'use client';

import { createToggleContext } from '@/components/dashboard/dev/ToggleContext';

export interface DevPageStarterContext {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const { Context, Provider } = createToggleContext<DevPageStarterContext>((open, setOpen) => ({ open, setOpen }));

export const GetStartedContext = Context;
export default Provider;
