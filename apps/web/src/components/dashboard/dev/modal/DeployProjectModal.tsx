'use client';

import { Button } from '@repo/ui/components/button';
import * as React from 'react';
import { startTransition, useContext } from 'react';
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
import { useTranslations } from 'next-intl';
import { useRouter } from '@repo/shared/navigation';
import { HardDriveDownloadIcon, InfoIcon, Loader2Icon, ShieldIcon } from 'lucide-react';
import IconModalSection from '@/components/util/IconModalSection';
import { DevProjectSidebarContext } from '@/components/dashboard/dev/navigation/DevProjectSidebarContextProvider';
import { DeployProjectContext } from '@/components/dashboard/dev/modal/DeployProjectContextProvider';
import DeployProjectModalButton from '@/components/dashboard/dev/modal/DeployProjectModalButton';
import { FormRootError, useAction } from '@repo/forms/client';
import type { FormActionResult } from '@repo/forms';

interface Properties {
  action: () => Promise<FormActionResult>;
}

export default function DeployProjectModal({ action }: Properties) {
  const { open, setOpen } = useContext(DeployProjectContext)!;
  const router = useRouter();
  const t = useTranslations('DeployProjectModal');
  const sidebarCtx = useContext(DevProjectSidebarContext);

  const { execute, pending, error } = useAction(action, {
    onSuccess: () => {
      setOpen(false);
      startTransition(() => router.refresh());
    }
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <DeployProjectModalButton disabled={sidebarCtx?.connected} />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
          <DialogDescription asChild className="mt-4! text-left">
            <div>
              {t.rich('primary', {
                b: (chunks: React.ReactNode) => <span className="font-medium text-primary">{chunks}</span>
              })}

              <IconModalSection className="mt-4" name="DeployProjectModal" tKey="secondary" icon={ShieldIcon} />
              {/*<IconModalSection className="mt-4" t={t} tKey="tertiary" icon={LightbulbIcon} values={{*/}
              {/*  link: (chunks: any) => (*/}
              {/*    <LinkTextButton target="_blank" href="/about" className="font-normal! text-primary!">*/}
              {/*      {chunks}*/}
              {/*    </LinkTextButton>*/}
              {/*  )*/}
              {/*}} />*/}
              <IconModalSection className="mt-4 opacity-70" name="DeployProjectModal" tKey="note" icon={InfoIcon} />
            </div>
          </DialogDescription>
        </DialogHeader>

        <FormRootError error={error} />

        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="secondary">
              {t('cancel')}
            </Button>
          </DialogClose>
          <Button
            type="button"
            disabled={pending}
            onClick={(event) => {
              event.stopPropagation();
              execute();
            }}
          >
            {pending ? (
              <Loader2Icon className="mr-2 size-4 animate-spin" />
            ) : (
              <HardDriveDownloadIcon className="mr-2 size-4" />
            )}
            {t('submit')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
