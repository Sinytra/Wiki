import {
  forwardRef,
  type ComponentType,
  type ForwardRefExoticComponent,
  type PropsWithoutRef,
  type RefAttributes
} from 'react';

export function createPrefetchlessLink<TProps extends { prefetch?: unknown }>(
  Link: ComponentType<TProps & RefAttributes<HTMLAnchorElement>>
): ForwardRefExoticComponent<PropsWithoutRef<TProps> & RefAttributes<HTMLAnchorElement>> {
  return forwardRef<HTMLAnchorElement, TProps>(function PrefetchlessLink({ prefetch = false, ...rest }, ref) {
    return <Link {...(rest as unknown as TProps)} prefetch={prefetch as TProps['prefetch']} ref={ref} />;
  });
}
