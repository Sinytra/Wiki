'use client';

import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@repo/ui/components/form';
import { z } from 'zod';
import { Button } from '@repo/ui/components/button';
import { useTranslations } from 'next-intl';
import { projectUpdateSchema } from '@repo/shared/schemas';
import * as React from 'react';
import { useRouter } from '@repo/shared/navigation';
import { DevProjectData } from '@sinytra/wiki-api-types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@repo/ui/components/select';
import { toast } from 'sonner';
import { FormRootError, useZodForm } from '@repo/forms/client';
import type { FormActionResult } from '@repo/forms';
import type { UseFormReturn } from 'react-hook-form';

interface Props {
  project: DevProjectData;
  formAction: (data: z.infer<typeof projectUpdateSchema>) => Promise<FormActionResult>;
}

function ProjectSettingsFormBody({ form }: { form: UseFormReturn<z.infer<typeof projectUpdateSchema>> }) {
  const t = useTranslations('DevProjectSettingsPage.form');
  const u = useTranslations('ProjectVisibility');

  return (
    <div className="space-y-8">
      <FormField
        control={form.control}
        name="visibility"
        render={({ field }) => (
          <FormItem>
            <FormLabel>{t('visibility.title')}</FormLabel>
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <p className="w-full text-sm leading-5.5 text-wrap text-secondary">
                {t('visibility.public_desc')}
                <br />
                {t('visibility.unlisted_desc')}
                <br />
                {t('visibility.private_desc')}
              </p>
              <div className="sm:w-80">
                <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value ?? ''}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder={t('visibility.placeholder')} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {...(['public', 'unlisted', 'private'] as const).map((v) => (
                      <SelectItem key={v} value={v}>
                        {u(v)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}

export default function DevProjectGeneralSettings({ project, formAction }: Props) {
  const u = useTranslations('DevProjectSettingsPage');
  const router = useRouter();

  const { form, action, rootError } = useZodForm({
    schema: projectUpdateSchema,
    action: formAction,
    defaultValues: {
      visibility: project.visibility
    },
    onSuccess: () => {
      toast.success(u('toast.success'));
      router.refresh();
    }
  });

  return (
    <Form {...form}>
      <form action={action} className="mt-4 flex h-full flex-col space-y-5">
        <ProjectSettingsFormBody form={form} />

        <div className="ml-auto w-fit">
          <Button type="submit">{u('save')}</Button>
        </div>

        <FormRootError error={rootError} />
      </form>
    </Form>
  );
}
