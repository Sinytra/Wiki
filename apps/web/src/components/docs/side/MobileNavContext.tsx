'use client';

import { createContext, useEffect, useState, type ReactNode } from 'react';
import { usePathname } from '@repo/shared/navigation';

export type NavMenuType = 'file-tree' | 'search' | 'project-nav' | 'site-nav' | 'none';

export interface MobileNavContext {
  open: NavMenuType;
  setOpen: (open: NavMenuType) => void;
  hidden: boolean;
  setHidden: (hidden: boolean) => void;
}

export const MobileNavContext = createContext<MobileNavContext | null>(null);

export default function MobileNavContextProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState<NavMenuType>('none');
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (open === 'none') {
      window.document.body.classList.remove('no-scroll');
    } else {
      window.document.body.classList.add('no-scroll');
    }
  }, [open]);

  useEffect(() => {
    setOpen('none');
  }, [pathname]);

  return <MobileNavContext.Provider value={{ open, setOpen, hidden, setHidden }}>{children}</MobileNavContext.Provider>;
}
