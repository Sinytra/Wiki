import { type AnchorHTMLAttributes, type ReactNode } from 'react';
import NextLink, { type LinkProps as NextLinkProps } from 'next/link';
import { createPrefetchlessLink } from './PrefetchlessLink';

export type NavLinkProps = NextLinkProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof NextLinkProps> & {
    children?: ReactNode;
  };

export const NavLink = createPrefetchlessLink<NavLinkProps>(NextLink);
