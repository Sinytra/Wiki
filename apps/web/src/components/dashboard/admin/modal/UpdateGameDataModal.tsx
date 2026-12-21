'use client';

import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@repo/ui/components/form';
import * as React from 'react';
import { useEffect, useState } from 'react';
import { updateGameDataSchema } from '@repo/shared/schemas';
import { useTranslations } from 'next-intl';
import { RefreshCcwIcon } from 'lucide-react';
import { Button } from '@repo/ui/components/button';
import { useRouter } from '@repo/shared/navigation';
import clientActions from '@/lib/forms/clientActions';
import { toast } from 'sonner';
import usePageDataReloadTransition from '@repo/shared/client/usePageDataReloadTransition';
import { Input } from '@repo/ui/components/input';
import { Switch } from '@repo/ui/components/switch';
import { FormDialog, useZodForm } from '@repo/forms/client';

export default function UpdateGameDataModal() {
  const [open, setOpen] = useState(false);
  const reload = usePageDataReloadTransition();

  const t = useTranslations('UpdateGameDataModal');
  const u = useTranslations('GenericForm');
  const router = useRouter();

  const { form, action, rootError, reset } = useZodForm({
    schema: updateGameDataSchema,
    action: clientActions.handleUpdateGameDataFormClient,
    defaultValues: {
      update_loader: false
    },
    onSuccess: () => {
      setOpen(false);
      toast.success(t('success.title'), { description: t('success.desc') });
      reload(() => router.refresh());
    }
  });

  useEffect(() => {
    if (open) {
      reset();
    }
  }, [open, reset]);

  return (
    <FormDialog
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button size="sm">
          <RefreshCcwIcon className="mr-2 h-4 w-4" />
          {t('button')}
        </Button>
      }
      title={t('title')}
      description={t('desc')}
      cancelLabel={u('cancel')}
      submitLabel={t('submit')}
      form={form}
      action={action}
      rootError={rootError}
    >
      <FormField
        control={form.control}
        name="game_version"
        render={({ field }) => (
          <FormItem>
            <FormLabel>{t('game_version.title')}</FormLabel>
            <FormControl>
              <Input placeholder="1.21.1" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="update_loader"
        render={({ field }) => (
          <FormItem className="flex flex-row items-center justify-between rounded-lg border border-tertiary p-3">
            <div className="mb-0!">
              <FormLabel>{t('update_loader.title')}</FormLabel>
            </div>
            <FormControl>
              <Switch className="mt-0! mb-0!" checked={field.value ?? false} onCheckedChange={field.onChange} />
            </FormControl>
          </FormItem>
        )}
      />
    </FormDialog>
  );
}
