'use client';

import * as React from 'react';
import { startTransition, useContext } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@repo/shared/navigation';
import { HardDriveDownloadIcon, InfoIcon, ShieldIcon } from 'lucide-react';
import IconModalSection from '@/components/util/IconModalSection';
import { DevProjectSidebarContext } from '@/components/dashboard/dev/navigation/DevProjectSidebarContextProvider';
import { DeployProjectContext } from '@/components/dashboard/dev/modal/DeployProjectContextProvider';
import DeployProjectModalButton from '@/components/dashboard/dev/modal/DeployProjectModalButton';
import { ActionDialog } from '@repo/forms/client';
import type { FormActionResult } from '@repo/forms';

interface Properties {
  action: () => Promise<FormActionResult>;
}

export default function DeployProjectModal({ action }: Properties) {
  const { open, setOpen } = useContext(DeployProjectContext)!;
  const router = useRouter();
  const t = useTranslations('DeployProjectModal');
  const sidebarCtx = useContext(DevProjectSidebarContext);

  return (
    <ActionDialog
      open={open}
      onOpenChange={setOpen}
      trigger={<DeployProjectModalButton disabled={sidebarCtx?.connected} />}
      title={t('title')}
      descriptionAsChild
      descriptionClassName="mt-4! text-left"
      description={
        <div>
          {t.rich('primary', {
            b: (chunks: React.ReactNode) => <span className="font-medium text-primary">{chunks}</span>
          })}

          <IconModalSection className="mt-4" name="DeployProjectModal" tKey="secondary" icon={ShieldIcon} />
          <IconModalSection className="mt-4 opacity-70" name="DeployProjectModal" tKey="note" icon={InfoIcon} />
        </div>
      }
      cancelLabel={t('cancel')}
      submitLabel={t('submit')}
      submitIcon={HardDriveDownloadIcon}
      action={action}
      onSuccess={() => {
        setOpen(false);
        startTransition(() => router.refresh());
      }}
    />
  );
}
