'use client';

import { ChevronDown } from 'lucide-react';
import * as React from 'react';
import { ReactNode, useContext, useEffect, useRef, useState } from 'react';
import { cn } from '@repo/ui/lib/utils';
import { usePathname } from '@repo/shared/navigation';
import { LeftSidebarContext } from '@/components/docs/side/LeftSidebarContext';

interface DocsFileTreeFolderProps {
  name: string;
  path: string;
  icon?: ReactNode;
  level: number;
  children: ReactNode;
}

export default function DocsFileTreeFolder({ name, path, icon, level, children }: DocsFileTreeFolderProps) {
  const { folderStates, setFolderStates } = useContext(LeftSidebarContext)!;
  const currentPath = usePathname().split('/').slice(5).join('/');

  const defaultOpen = currentPath.length > 0 && currentPath.startsWith(path + '/');

  const rendered = useRef(false);
  const [isOpen, setOpen] = useState((!rendered.current && defaultOpen) || folderStates[level] === path);

  useEffect(() => {
    if (!rendered.current && defaultOpen) {
      rendered.current = true;

      // @ts-expect-error keys
      setFolderStates((v) => {
        const newStates = { ...v, [level]: path };
        Object.keys(newStates)
          .filter((k) => Number(k) > level && !currentPath.startsWith(newStates[k]))
          .forEach((k) => delete newStates[k]);
        return newStates;
      });
    }
  }, []);

  useEffect(() => {
    setOpen(folderStates[level] === path);
  }, [folderStates]);

  function toggleOpen() {
    // @ts-expect-error states
    setFolderStates((v) => {
      // Close other folders at the same level
      const newStates = { ...v, [level]: isOpen ? undefined : path };
      // Close all nested folders
      if (isOpen) {
        Object.keys(newStates)
          .filter((k) => Number(k) > level)
          .forEach((k) => delete newStates[k]);
      }
      return newStates;
    });
  }

  return (
    <div className={cn('accordion flex flex-col', isOpen && 'open')}>
      <button
        onClick={toggleOpen}
        data-state={isOpen ? 'open' : 'closed'}
        className={cn(
          'flex items-center rounded-sm bg-primary px-3 py-2 text-sm font-medium text-secondary hover:bg-secondary',
          'hover:text-primary-alt [&[data-state=open]>svg:last-child]:rotate-180'
        )}
      >
        {icon}
        {name}
        <ChevronDown className="ml-auto h-4 w-4 shrink-0 transition-transform duration-200" />
      </button>
      <div className="accordion-body">
        <div>
          <div className="mt-2 ml-2 flex flex-col gap-2 border-l border-tertiary pl-2">{children}</div>
        </div>
      </div>
    </div>
  );
}
