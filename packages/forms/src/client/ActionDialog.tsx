'use client';

import { ComponentProps, ComponentType, ReactNode } from 'react';
import { Loader2Icon } from 'lucide-react';
import { Button } from '@repo/ui/components/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@repo/ui/components/dialog';
import { FormActionResult } from '../index';
import { useAction } from './useAction';
import FormRootError from './FormRootError';

export interface ActionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  descriptionAsChild?: boolean;
  descriptionClassName?: string;
  children?: ReactNode;
  cancelLabel: string;
  submitLabel: string;
  submitVariant?: ComponentProps<typeof Button>['variant'];
  submitIcon?: ComponentType<{ className?: string }>;
  disabled?: boolean;
  action: () => Promise<FormActionResult>;
  onSuccess?: () => void;
  onError?: (result: FormActionResult) => void;
}

export default function ActionDialog({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  descriptionAsChild,
  descriptionClassName,
  children,
  cancelLabel,
  submitLabel,
  submitVariant,
  submitIcon: SubmitIcon,
  disabled,
  action,
  onSuccess,
  onError
}: ActionDialogProps) {
  const { execute, pending, error } = useAction(action, {
    onSuccess: () => onSuccess?.(),
    onError
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description &&
            (descriptionAsChild ? (
              <DialogDescription asChild className={descriptionClassName}>
                {description}
              </DialogDescription>
            ) : (
              <DialogDescription className={descriptionClassName}>{description}</DialogDescription>
            ))}
        </DialogHeader>

        {children}
        <FormRootError error={error} />

        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="secondary" onClick={(event) => event.stopPropagation()}>
              {cancelLabel}
            </Button>
          </DialogClose>
          <Button
            type="button"
            variant={submitVariant}
            disabled={pending || disabled}
            onClick={(event) => {
              event.stopPropagation();
              execute();
            }}
          >
            {pending ? (
              <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              SubmitIcon && <SubmitIcon className="mr-2 h-4 w-4" />
            )}
            {submitLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
