'use client';

import { ComponentProps, ComponentType } from 'react';
import { Loader2Icon } from 'lucide-react';
import { Button } from '@repo/ui/components/button';
import { FormActionResult } from '../index';
import { useAction } from './useAction';

export interface ActionButtonProps<T = unknown> extends Omit<
  ComponentProps<typeof Button>,
  'onClick' | 'disabled' | 'onError'
> {
  action: () => Promise<FormActionResult<T>>;
  onSuccess?: (data: T) => void;
  onError?: (result: FormActionResult<T>) => void;
  disabled?: boolean;
  icon?: ComponentType<{ className?: string }>;
}

export default function ActionButton<T = unknown>({
  action,
  onSuccess,
  onError,
  disabled,
  icon: Icon,
  children,
  ...props
}: ActionButtonProps<T>) {
  const { execute, pending } = useAction(action, { onSuccess, onError });

  return (
    <Button
      type="button"
      {...({ 'data-pending': pending ? 'true' : 'false' } as Record<string, string>)}
      {...props}
      disabled={disabled || pending}
      onClick={execute}
    >
      {pending ? <Loader2Icon className="mr-2 size-4 animate-spin" /> : Icon && <Icon className="mr-2 size-4" />}
      {children}
    </Button>
  );
}
