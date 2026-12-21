import { Button } from '@repo/ui/components/button';
import { cn } from '@repo/ui/lib/utils';
import { LocaleNavLink } from '@/components/navigation/link/LocaleNavLink';
import type { ReactNode } from 'react';

export default function LinkTextButton({
  href,
  target,
  className,
  children
}: {
  href: string;
  target?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className="inline-block text-primary">
      <Button
        type="button"
        variant="link"
        asChild
        className={cn(className, 'h-fit p-0 font-light text-wrap hover:text-primary/80!')}
      >
        <LocaleNavLink href={href} target={target}>
          {children}
        </LocaleNavLink>
      </Button>
    </div>
  );
}
