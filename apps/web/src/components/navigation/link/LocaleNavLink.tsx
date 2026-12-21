import { ComponentPropsWithoutRef } from 'react';
import { LocaleLink as NextLink } from '@repo/shared/navigation';
import { createPrefetchlessLink } from './PrefetchlessLink';

type LocaleNavLinkProps = ComponentPropsWithoutRef<typeof NextLink>;

export const LocaleNavLink = createPrefetchlessLink<LocaleNavLinkProps>(NextLink);
