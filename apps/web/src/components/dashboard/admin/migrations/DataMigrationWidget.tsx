'use client';

import { PlayIcon } from 'lucide-react';
import { toast } from 'sonner';
import { DataMigration } from '@sinytra/wiki-api-types';
import { ActionButton } from '@repo/forms/client';
import type { FormActionResult } from '@repo/forms';

export default function DataMigrationWidget({
  migration,
  action
}: {
  migration: DataMigration;
  action: () => Promise<FormActionResult>;
}) {
  return (
    <div className="flex flex-row items-center justify-between rounded-sm border border-tertiary bg-primary-alt p-3">
      <div className="flex flex-col gap-1">
        <span className="text-base font-medium">{migration.title}</span>
        <span className="text-sm text-secondary">{migration.desc}</span>
      </div>

      <ActionButton
        action={action}
        icon={PlayIcon}
        size="sm"
        onSuccess={() => toast.success('Data migration started')}
        onError={() => toast.error('Data migration failed')}
      >
        Run
      </ActionButton>
    </div>
  );
}
