import { setContextLocale } from '@/lib/locales/routing';
import DevProjectPageTitle from '@/components/dashboard/dev/project/DevProjectPageTitle';
import * as React from 'react';
import { getTranslations } from 'next-intl/server';
import { handleApiCall } from '@/lib/apiCall';
import { adminApi } from '@repo/service/server';
import { handleDataMigration } from '@/lib/forms/adminActions';
import DataMigrationWidget from '@/components/dashboard/admin/migrations/DataMigrationWidget';
import ClientLocaleProvider from '@repo/ui/util/ClientLocaleProvider';

type Properties = {
  params: Promise<{
    locale: string;
    project: string;
  }>;
};

export default async function AdminMigrationsPage(props: Properties) {
  const params = await props.params;
  setContextLocale(params.locale);
  const t = await getTranslations('AdminMigrations');

  const migrations = handleApiCall(await adminApi.getDataMigrations());

  return (
    <div className="space-y-3 pt-1">
      <DevProjectPageTitle title={t('title')} desc={t('desc')} />

      <ClientLocaleProvider keys={['FormActions', 'ProjectError']}>
        {...migrations.map((migration) => (
          <DataMigrationWidget
            key={migration.id}
            migration={migration}
            action={handleDataMigration.bind(null, migration.id)}
          />
        ))}
      </ClientLocaleProvider>
      {migrations.length < 1 && <p className="text-secondary">{t('empty')}</p>}
    </div>
  );
}
