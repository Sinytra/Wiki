'use client';

import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@repo/ui/components/form';
import * as React from 'react';
import { useEffect, useState } from 'react';
import { revalidateCacheSchema } from '@repo/shared/schemas';
import { Input } from '@repo/ui/components/input';
import { useTranslations } from 'next-intl';
import { RefreshCcwIcon } from 'lucide-react';
import { Button } from '@repo/ui/components/button';
import { useRouter } from '@repo/shared/navigation';
import { toast } from 'sonner';
import { FormDialog, useZodForm } from '@repo/forms/client';
import type { FormActionResult } from '@repo/forms';
import { z } from 'zod';

export interface RevalidateCacheModalProps {
  formAction: (data: z.infer<typeof revalidateCacheSchema>) => Promise<FormActionResult>;
}

export function RevalidateCacheModal({ formAction }: RevalidateCacheModalProps) {
  const [open, setOpen] = useState(false);

  const t = useTranslations('RevalidateCacheModal');
  const u = useTranslations('GenericForm');
  const router = useRouter();

  const { form, action, rootError, reset } = useZodForm({
    schema: revalidateCacheSchema,
    action: formAction,
    onSuccess: () => {
      setOpen(false);
      toast.success(t('success'));
      router.refresh();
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
        name="tag"
        render={({ field }) => (
          <FormItem>
            <FormLabel>{t('tag.title')}</FormLabel>
            <FormControl>
              <Input {...field} />
            </FormControl>
            <FormDescription>{t('tag.desc')}</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </FormDialog>
  );
}
