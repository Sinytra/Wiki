'use client';

import MobileNavHamburger from '@/components/navigation/header/hamburger/MobileNavHamburger';
import MobileNavScreen from '@/components/navigation/header/MobileNavScreen';
import { useContext, type ReactNode } from 'react';
import { MobileNavContext } from '@/components/docs/side/MobileNavContext';

export default function MobileNav({
  menu = 'site-nav',
  className = 'sm:hidden',
  screenClassName = 'top-nav-height bg-primary',
  children
}: {
  menu?: 'site-nav' | 'project-nav';
  className?: string;
  screenClassName?: string;
  children: ReactNode;
}) {
  const { open, setOpen } = useContext(MobileNavContext)!;

  return (
    <div className={className}>
      <MobileNavHamburger active={open === menu} setOpen={() => setOpen(open !== menu ? menu : 'none')} />
      <MobileNavScreen className={screenClassName} isVisible={open === menu}>
        {children}
      </MobileNavScreen>
    </div>
  );
}
