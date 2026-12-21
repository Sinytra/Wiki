'use client';

import { ReactNode } from 'react';
import { FieldValues, UseFormReturn } from 'react-hook-form';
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
import { Form } from '@repo/ui/components/form';
import { Button } from '@repo/ui/components/button';
import FormSubmitButton from '@repo/ui/components/forms/FormSubmitButton';
import { cn } from '@repo/ui/lib/utils';
import { FormRootError as RootFormError } from '../index';
import FormRootError from './FormRootError';

export interface FormDialogProps<Values extends FieldValues = FieldValues> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  cancelLabel: string;
  submitLabel: string;
  form: UseFormReturn<Values>;
  action: () => void;
  children: ReactNode;
  rootError?: RootFormError | null;
  detailsLabel?: string;
  submitButton?: ReactNode;
  contentClassName?: string;
}

export default function FormDialog<Values extends FieldValues>({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  cancelLabel,
  submitLabel,
  form,
  action,
  children,
  rootError,
  detailsLabel,
  submitButton,
  contentClassName
}: FormDialogProps<Values>) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className={cn('outline-hidden!', contentClassName)}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>

        <Form {...form}>
          <form action={action} className="space-y-6 focus:outline-hidden" tabIndex={0}>
            {children}
            <FormRootError error={rootError} detailsLabel={detailsLabel} />
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="secondary" onClick={(event) => event.stopPropagation()}>
                  {cancelLabel}
                </Button>
              </DialogClose>
              {submitButton ?? <FormSubmitButton>{submitLabel}</FormSubmitButton>}
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
