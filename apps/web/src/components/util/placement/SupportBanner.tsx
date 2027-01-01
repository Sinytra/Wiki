import { useTranslations } from 'next-intl';
import { cn } from '@repo/ui/lib/utils';
import PatreonIcon from '@repo/ui/icons/PatreonIcon';

interface Props {
  shift?: boolean;
}

export default function SupportBanner({ shift }: Props) {
  const t = useTranslations('SupportBanner');

  return (
    <div className={cn('flex h-full flex-col', shift && 'justify-end')}>
      <a
        href="https://www.patreon.com/cw/Su5eD"
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          'group not-prose mx-auto flex size-full h-fit max-w-75 flex-col items-center rounded-md border p-5',
          'border-tertiary bg-primary-alt/80 text-center no-underline outline-none hover:border-brand-patreon/50',
          'focus-visible:border-brand-patreon/70 focus-visible:ring-2 focus-visible:ring-brand-patreon/50'
        )}
      >
        <span className="mb-6 flex flex-col gap-4">
          <span className="text-lg font-semibold text-primary">{t('title')}</span>
          <span className="text-sm text-balance text-secondary">{t('desc')}</span>
        </span>

        <span
          className={cn(
            'flex w-full items-center justify-center gap-2 rounded-sm bg-brand-patreon/75 px-3 py-2',
            'mt-auto text-sm font-semibold text-white'
          )}
        >
          <PatreonIcon className="shrink-0" width={14} height={14} />
          {t('button')}
        </span>
      </a>
    </div>
  );
}
