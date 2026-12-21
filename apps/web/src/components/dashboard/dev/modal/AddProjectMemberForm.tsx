'use client';

import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@repo/ui/components/form';
import * as React from 'react';
import { useEffect, useState } from 'react';
import { addProjectMemberSchema } from '@repo/shared/schemas';
import { Input } from '@repo/ui/components/input';
import { useTranslations } from 'next-intl';
import { PlusIcon } from 'lucide-react';
import { Button } from '@repo/ui/components/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@repo/ui/components/select';
import { FormDialog, useZodForm } from '@repo/forms/client';
import type { FormActionResult } from '@repo/forms';
import { toast } from 'sonner';
import { useRouter } from '@repo/shared/navigation';
import usePageDataReloadTransition from '@repo/shared/client/usePageDataReloadTransition';

interface Props {
  formAction: (data: unknown) => Promise<FormActionResult>;
}

export default function AddProjectMemberForm({ formAction }: Props) {
  const t = useTranslations('AddProjectMemberForm');
  const u = useTranslations('ProjectMemberRole');
  const router = useRouter();
  const reload = usePageDataReloadTransition();
  const [open, setOpen] = useState(false);

  const { form, action, rootError, reset } = useZodForm({
    schema: addProjectMemberSchema,
    action: (data) => formAction(data),
    onSuccess: () => {
      setOpen(false);
      toast.success(t('success'));
      reload(() => router.refresh());
    }
  });

  useEffect(() => {
    if (open) {
      reset();
    }
  }, [reset, open]);

  return (
    <FormDialog
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button size="sm">
          <PlusIcon className="mr-2 h-4 w-4" />
          {t('button')}
        </Button>
      }
      title={t('title')}
      description={t('desc')}
      cancelLabel={t('cancel')}
      submitLabel={t('submit')}
      form={form}
      action={action}
      rootError={rootError}
    >
      <FormField
        control={form.control}
        name="username"
        render={({ field }) => (
          <FormItem>
            <FormLabel>{t('username.title')}</FormLabel>
            <FormControl>
              <Input placeholder={t('username.placeholder')} {...field} />
            </FormControl>
            <FormDescription>{t('username.desc')}</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="role"
        render={({ field }) => (
          <FormItem>
            <FormLabel>{t('role.title')}</FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value ?? ''}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder={t('role.placeholder')} />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="owner">{u('owner')}</SelectItem>
                <SelectItem value="member">{u('member')}</SelectItem>
              </SelectContent>
            </Select>
            <FormDescription>{t('role.desc')}</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </FormDialog>
  );
}
