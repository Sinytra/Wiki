'use client';

import { createToggleContext } from '@/components/dashboard/dev/ToggleContext';

export interface DeployProjectContextState {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const { Context, Provider } = createToggleContext<DeployProjectContextState>((open, setOpen) => ({ open, setOpen }));

export const DeployProjectContext = Context;
export default Provider;
