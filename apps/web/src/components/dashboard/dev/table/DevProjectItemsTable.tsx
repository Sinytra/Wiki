import ImageWithFallback from '@/components/util/ImageWithFallback';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger
} from '@repo/ui/components/dropdown-menu';
import { Button } from '@repo/ui/components/button';
import { ExternalLinkIcon, MoreHorizontal } from 'lucide-react';
import { getInternalWikiLink } from '@repo/shared/gameContent';
import * as React from 'react';
import service from '@/lib/service';
import { ordinalColumn, TableColumn } from '@repo/ui/blocks/data-table/dataTableTypes';
import DataTable from '@repo/ui/blocks/data-table/DataTable';
import { useTranslations } from 'next-intl';
import { ProjectContext, ProjectVersions } from '@repo/shared/types/service';
import { ItemContentPage, PaginatedData } from '@sinytra/wiki-api-types';
import DevProjectTableEmptyState from '@/components/dashboard/dev/table/DevProjectTableEmptyState';
import { ReactNode, Suspense } from 'react';

function EmptyPlaceholder() {
  const t = useTranslations('DevProjectItemsTable.empty');

  return (
    <DevProjectTableEmptyState>
      <p className="text-base">{t('title')}</p>
      <p>{t('desc')}</p>
    </DevProjectTableEmptyState>
  );
}

async function ItemIcon({ id, icon, ctx }: { id: string; icon: string | null; ctx: ProjectContext }) {
  const iconRes = icon ? await service.assets.get(icon, ctx) : await service.assets.getItem(id, ctx);
  return <ImageWithFallback src={iconRes?.src} alt="icon" className="size-7 shrink-0" width={28} height={28} />;
}

export default function DevProjectItemsTable({
  data,
  ctx,
  versions,
  page,
  emptyState
}: {
  data: PaginatedData<ItemContentPage>;
  ctx: ProjectContext;
  versions: ProjectVersions;
  page: number;
  emptyState?: ReactNode;
}) {
  const t = useTranslations('DevProjectItemsTable');

  const columns: TableColumn<ItemContentPage>[] = [
    ordinalColumn,
    {
      id: 'icon',
      header: t('icon'),
      cell: (item) => {
        return (
          <div className="flex size-7 shrink-0 items-center justify-center">
            <Suspense>
              <ItemIcon icon={item.icon} id={item.id} ctx={ctx} key={item.icon || item.id} />
            </Suspense>
          </div>
        );
      },
      className: 'w-14'
    },
    {
      id: 'id',
      header: t('id'),
      cell: (item) => <div className="font-mono text-xs sm:text-sm">{item.id}</div>
    },
    {
      id: 'name',
      header: t('name'),
      cell: (item) => <div>{item.name}</div>
    },
    {
      id: 'path',
      header: t('path'),
      cell: (item) => <div className="font-medium">{item.path}</div>
    },
    {
      id: 'link',
      header: '',
      cell: (item) =>
        !item.path ? null : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="size-7 p-0 focus-visible:ring-0">
                <span className="sr-only">{t('actions.open')}</span>
                <MoreHorizontal className="w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>{t('actions.title')}</DropdownMenuLabel>
              <DropdownMenuItem>
                {/* FIXME cannot use ID here anymore */}
                <a
                  href={getInternalWikiLink(item.id, ctx)}
                  target="_blank"
                  className="flex w-full flex-row justify-between"
                  rel="noreferrer"
                >
                  {t('actions.view')}
                  <ExternalLinkIcon className="w-5" />
                </a>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      className: 'w-14'
    }
  ];

  return (
    <DataTable
      columns={columns}
      data={data}
      versions={versions}
      page={page}
      emptyState={emptyState ?? <EmptyPlaceholder />}
    />
  );
}
