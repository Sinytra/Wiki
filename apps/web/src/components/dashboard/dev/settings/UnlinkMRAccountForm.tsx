'use client';

import { toast } from 'sonner';
import { useRouter } from '@bprogress/next';
import { Link2Icon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { ActionButton } from '@repo/forms/client';
import type { FormActionResult } from '@repo/forms';

export default function UnlinkMRAccountForm({ callback }: { callback: () => Promise<FormActionResult> }) {
  const router = useRouter();
  const t = useTranslations('UserSettings');
  const u = useTranslations('UserSettings.connections.modrinth');

  return (
    <ActionButton
      action={callback}
      variant="destructive"
      size="sm"
      icon={Link2Icon}
      className="border border-destructive/70 bg-primary font-semibold hover:bg-secondary/80 data-[pending=true]:text-destructive/90"
      onSuccess={() => {
        toast.success(t('toast.unlink.success'));
        router.refresh();
      }}
      onError={() => {
        toast.error(t('toast.unlink.error'));
        router.refresh();
      }}
    >
      {u('disconnect')}
    </ActionButton>
  );
}
