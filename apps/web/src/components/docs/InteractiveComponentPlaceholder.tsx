import { useTranslations } from 'next-intl';
import { MaximizeIcon } from 'lucide-react';

export default function InteractiveComponentPlaceholder() {
  const t = useTranslations('InteractiveComponentPlaceholder');

  return (
    <div className="flex h-56 flex-col items-center justify-center gap-3 rounded-sm border border-dashed border-tertiary bg-primary-alt/40">
      <span className="flex flex-row items-center gap-2 text-xl opacity-70">
        <MaximizeIcon className="size-6" />
        {t('title')}
      </span>

      <span className="max-w-md text-center text-secondary opacity-70">{t('desc')}</span>
    </div>
  );
}
