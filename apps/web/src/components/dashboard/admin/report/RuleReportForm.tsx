'use client';

import { Button } from '@repo/ui/components/button';
import * as React from 'react';
import { ruleProjectReportSchema } from '@repo/shared/schemas';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import usePageDataReloadTransition from '@repo/shared/client/usePageDataReloadTransition';
import { useRouter } from '@repo/shared/navigation';
import { FormRootError, useZodForm } from '@repo/forms/client';
import type { FormActionResult } from '@repo/forms';
import { z } from 'zod';

interface Params {
  disabled: boolean;
  children: React.ReactNode;
  formAction: (data: z.infer<typeof ruleProjectReportSchema>) => Promise<FormActionResult>;
}

type Schema = z.infer<typeof ruleProjectReportSchema>;

export default function RuleReportForm({ disabled, children, formAction }: Params) {
  const t = useTranslations('ViewReportPage');
  const router = useRouter();
  const reload = usePageDataReloadTransition();
  let submittedResolution: Schema['resolution'] = 'accept';

  const { form, onSubmit, rootError } = useZodForm({
    schema: ruleProjectReportSchema,
    action: async (data) => {
      submittedResolution = data.resolution;
      return formAction(data);
    },
    onSuccess: () => {
      toast.success(t(`toast.${submittedResolution}`));
      reload(() => router.refresh());
    }
  });

  function submitForm(resolution: Schema['resolution']) {
    form.setValue('resolution', resolution);
    void onSubmit();
  }

  return (
    <form inert={disabled} className="space-y-6">
      {children}

      <FormRootError error={rootError} />

      {!disabled && (
        <div className="flex flex-row items-center justify-end gap-4">
          <Button variant="secondary" type="button" onClick={() => submitForm('dismiss')}>
            {t('actions.dismiss')}
          </Button>

          <Button type="button" onClick={() => submitForm('accept')}>
            {t('actions.accept')}
          </Button>
        </div>
      )}
    </form>
  );
}
