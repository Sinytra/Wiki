'use client';

import { createContext, type Context, type ReactNode, useState } from 'react';

function ToggleContextProvider<State>({
  context,
  buildState,
  children
}: {
  context: Context<State | null>;
  buildState: (open: boolean, setOpen: (open: boolean) => void) => State;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return <context.Provider value={buildState(open, setOpen)}>{children}</context.Provider>;
}

export function createToggleContext<State>(buildState: (open: boolean, setOpen: (open: boolean) => void) => State) {
  const Context = createContext<State | null>(null);

  function Provider({ children }: { children: ReactNode }) {
    return (
      <ToggleContextProvider context={Context} buildState={buildState}>
        {children}
      </ToggleContextProvider>
    );
  }

  return { Context, Provider };
}
