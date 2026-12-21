'use client';

import { ComponentProps } from 'react';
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
}

export default function ActionButton<T = unknown>({
  action,
  onSuccess,
  onError,
  disabled,
  children,
  ...props
}: ActionButtonProps<T>) {
  const { execute, pending } = useAction(action, { onSuccess, onError });

  return (
    <Button type="button" {...props} disabled={disabled || pending} onClick={execute}>
      {pending && <Loader2Icon className="mr-2 size-4 animate-spin" />}
      {children}
    </Button>
  );
}
