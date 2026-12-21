'use client';

import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@repo/ui/components/form';
import * as React from 'react';
import { useEffect, useState } from 'react';
import { createAccessKeySchema } from '@repo/shared/schemas';
import { Input } from '@repo/ui/components/input';
import { useTranslations } from 'next-intl';
import { PlusIcon } from 'lucide-react';
import { Button } from '@repo/ui/components/button';
import SaveAccessKeyModal from '@/components/dashboard/admin/modal/SaveAccessKeyModal';
import { CreateAccessKeyResponse } from '@sinytra/wiki-api-types';
import { useRouter } from '@repo/shared/navigation';
import { FormDialog, useZodForm } from '@repo/forms/client';
import type { FormActionResult } from '@repo/forms';
import { z } from 'zod';

export interface CreateAccessKeyModalProps {
  formAction: (data: z.infer<typeof createAccessKeySchema>) => Promise<FormActionResult<CreateAccessKeyResponse>>;
}

export default function CreateAccessKeyModal({ formAction }: CreateAccessKeyModalProps) {
  const [open, setOpen] = useState(false);
  const [resultOpen, setResultOpen] = useState(false);
  const [result, setResult] = useState<CreateAccessKeyResponse | null>(null);

  const t = useTranslations('CreateAccessKeyModal');
  const u = useTranslations('GenericForm');
  const router = useRouter();

  const { form, action, rootError, reset } = useZodForm<typeof createAccessKeySchema, CreateAccessKeyResponse>({
    schema: createAccessKeySchema,
    action: formAction,
    onSuccess: (data) => {
      setOpen(false);
      setResult(data);
      setResultOpen(true);
      router.refresh();
    }
  });

  useEffect(() => {
    if (open) {
      reset();
    }
  }, [reset, open]);

  return (
    <div>
      <SaveAccessKeyModal open={resultOpen} setOpen={setResultOpen} result={result} />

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
        cancelLabel={u('cancel')}
        submitLabel={t('submit')}
        form={form}
        action={action}
        rootError={rootError}
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('name.title')}</FormLabel>
              <FormControl>
                <Input placeholder={t('name.placeholder')} {...field} />
              </FormControl>
              <FormDescription>{t('name.desc')}</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="days_valid"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('days_valid.title')}</FormLabel>
              <FormControl>
                <Input placeholder="90" {...field} />
              </FormControl>
              <FormDescription>{t('days_valid.desc')}</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      </FormDialog>
    </div>
  );
}
