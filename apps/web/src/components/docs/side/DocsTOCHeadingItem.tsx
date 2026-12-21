'use client';

import { useContext } from 'react';
import { MobileNavContext } from '@/components/docs/side/MobileNavContext';
import { cn } from '@repo/ui/lib/utils';
import { FileHeading } from '@repo/markdown';
import ToggleChevron from '@repo/ui/util/ToggleChevron';

export interface HeadingNode {
  heading: FileHeading;
  children: HeadingNode[];
}

interface HeadingItemProps {
  node: HeadingNode;
  activeId: string;
  collapsed: Record<string, boolean>;
  setCollapsed: (id: string, value: boolean) => void;
  first?: boolean;
}

export function buildHeadingTree(headings: FileHeading[]): HeadingNode[] {
  const roots: HeadingNode[] = [];
  const ancestors: HeadingNode[] = [];

  for (const heading of headings) {
    const node: HeadingNode = { heading, children: [] };

    while (ancestors.length > 0 && ancestors[ancestors.length - 1]!.heading.depth >= heading.depth) {
      ancestors.pop();
    }

    const parent = ancestors[ancestors.length - 1];
    (parent ? parent.children : roots).push(node);
    ancestors.push(node);
  }

  return roots;
}

function containsHeading(node: HeadingNode, id: string): boolean {
  return node.children.some((child) => child.heading.id === id || containsHeading(child, id));
}

export function HeadingItem({ node, activeId, collapsed, setCollapsed, first }: HeadingItemProps) {
  const { heading, children } = node;
  const { setOpen } = useContext(MobileNavContext)!;
  const isOpen = !collapsed[heading.id];
  const isActive = activeId === heading.id || (!isOpen && containsHeading(node, activeId));

  const link = (
    <a
      href={`#${heading.id}`}
      className={cn(
        'block py-1 text-secondary transition-colors hover:text-primary',
        isActive && 'text-primary',
        first && 'pt-0!'
      )}
      onClick={(e) => {
        e.preventDefault();
        setOpen('none');
        setTimeout(() => {
          document.getElementById(heading.id)?.scrollIntoView({
            behavior: 'smooth'
          });
        }, 0);
      }}
    >
      {heading.value}
    </a>
  );

  if (children.length === 0) {
    return (
      <li className="flex items-start gap-1">
        <span className="size-4 shrink-0" />
        {link}
      </li>
    );
  }

  return (
    <li>
      <details className="group" open={isOpen} onToggle={(e) => setCollapsed(heading.id, !e.currentTarget.open)}>
        <summary
          className="flex list-none items-start gap-1 [&::-webkit-details-marker]:hidden"
          onClick={(e) => e.preventDefault()}
        >
          <button
            type="button"
            aria-expanded={isOpen}
            aria-label={heading.value}
            className={cn('shrink-0 cursor-pointer py-1 text-secondary hover:text-primary', first && 'pt-0!')}
            onClick={() => setCollapsed(heading.id, isOpen)}
          >
            <ToggleChevron className="size-4 group-open:rotate-180" />
          </button>
          {link}
        </summary>

        <ul className="space-y-1 pl-3">
          {children.map((child) => (
            <HeadingItem
              key={child.heading.id}
              node={child}
              activeId={activeId}
              collapsed={collapsed}
              setCollapsed={setCollapsed}
            />
          ))}
        </ul>
      </details>
    </li>
  );
}
