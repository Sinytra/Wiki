import { ChangelogEntry } from '@sinytra/wiki-api-types';
import type { ReactNode } from 'react';

interface Props {
  changelog: ChangelogEntry[];
  title?: ReactNode;
}

export default function ChangelogList({ changelog, title }: Props) {
  return (
    <div className={title ? 'space-y-6' : 'space-y-2'}>
      {title && <h2 className="mb-4 text-xl font-semibold">{title}</h2>}
      {changelog.map((entry, index) => (
        <div
          key={index}
          className={title ? 'border-b border-border pb-4' : 'border-tertiary not-last:border-b not-last:pb-4'}
        >
          <h3 className="flex flex-row items-center justify-between text-lg font-semibold">
            {entry.version}
            {entry.date && <span className="text-sm font-medium text-secondary">{entry.date}</span>}
          </h3>
          <ul className="mt-2 list-inside list-disc">
            {entry.changes.map((change, changeIndex) => (
              <li key={changeIndex} className="text-secondary">
                {change}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
