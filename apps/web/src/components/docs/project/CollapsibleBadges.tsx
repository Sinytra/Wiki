'use client';

import { ReactNode, useState } from 'react';

export default function CollapsibleBadges({
  visible,
  more,
  less,
  children
}: {
  visible: ReactNode;
  more: string;
  less: string;
  children: ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="flex flex-col items-start gap-2">
      <div className="flex flex-row flex-wrap gap-1.5">
        {visible}
        {expanded && children}
      </div>
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
        className="flex cursor-pointer flex-row items-center gap-1 text-sm text-secondary hover:text-primary"
      >
        {expanded ? less : more}
      </button>
    </div>
  );
}
