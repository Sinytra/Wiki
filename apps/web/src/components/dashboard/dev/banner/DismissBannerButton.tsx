'use client';

import { useRouter } from '@repo/shared/navigation';
import { XIcon } from 'lucide-react';
import { ActionButton } from '@repo/forms/client';
import type { FormActionResult } from '@repo/forms';

interface Props {
  formAction: () => Promise<FormActionResult>;
}

export default function DismissBannerButton({ formAction }: Props) {
  const router = useRouter();

  return (
    <ActionButton
      action={formAction}
      onSuccess={() => router.refresh()}
      size="icon"
      variant="ghost"
      className="mb-auto size-5 opacity-50"
    >
      <XIcon className="size-4" />
    </ActionButton>
  );
}
