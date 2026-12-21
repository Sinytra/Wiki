'use client';

import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import DocsSidebarBase from '@/components/docs/side/DocsSidebarBase';
import { cn } from '@repo/ui/lib/utils';
import { useTranslations } from 'next-intl';
import { FileHeading } from '@repo/markdown';
import { buildHeadingTree, HeadingItem } from '@/components/docs/side/DocsTOCHeadingItem';

export interface DocsTOCSidebarBaseProps {
  headings: FileHeading[];
  type: 'left' | 'right';
  className?: string;
  solid?: boolean;
  footer?: ReactNode;
  placement?: ReactNode;
}

export default function DocsTOCSidebarBase({
  headings,
  type,
  className,
  solid,
  footer,
  placement
}: DocsTOCSidebarBaseProps) {
  const t = useTranslations('DocsNonContentRightSidebar');

  const [activeId, setActiveId] = useState<string>('');
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [showTopGradient, setShowTopGradient] = useState(false);
  const [showBottomGradient, setShowBottomGradient] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const visibleHeadings = useMemo(() => headings.filter((h) => h.depth < 4), [headings]);
  const headingTree = useMemo(() => buildHeadingTree(visibleHeadings), [visibleHeadings]);

  const updateCollapsed = (id: string, value: boolean) =>
    setCollapsed((prev) => (prev[id] === value ? prev : { ...prev, [id]: value }));

  useEffect(() => {
    const handleScroll = () => {
      const headingElements = visibleHeadings.map((heading) => document.getElementById(heading.id)).filter(Boolean);
      const activeHeading = headingElements.find((el) => {
        if (el) {
          const rect = el.getBoundingClientRect();
          return rect.top >= 0 && rect.top <= window.innerHeight / 2;
        }
        return false;
      });
      if (activeHeading) {
        setActiveId(activeHeading.id);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [visibleHeadings]);

  useEffect(() => {
    const checkOverflow = () => {
      if (listRef.current) {
        const { scrollTop, scrollHeight, clientHeight } = listRef.current;
        setShowTopGradient(scrollTop > 0);
        setShowBottomGradient(scrollTop + clientHeight < scrollHeight);
      }
    };

    const listElement = listRef.current;
    if (listElement) {
      listElement.addEventListener('scroll', checkOverflow);
      window.addEventListener('resize', checkOverflow);
      checkOverflow();
    }

    return () => {
      if (listElement) {
        listElement.removeEventListener('scroll', checkOverflow);
      }
      window.removeEventListener('resize', checkOverflow);
    };
  }, [visibleHeadings, collapsed]);

  return (
    <DocsSidebarBase
      type={type}
      title={t('title')}
      className={cn('shrink-0', className)}
      tagName="nav"
      solid={solid}
      placement={placement}
    >
      <div className="relative">
        {showTopGradient && (
          <div className="from-background pointer-events-none absolute top-0 right-0 left-0 h-12 bg-linear-to-b to-transparent" />
        )}
        <div ref={listRef} className="scrollbar-none max-h-[80vh] overflow-y-auto pr-4">
          <ul className="space-y-1 text-sm">
            {headingTree.map((node, index) => (
              <HeadingItem
                key={node.heading.id}
                node={node}
                activeId={activeId}
                collapsed={collapsed}
                setCollapsed={updateCollapsed}
                first={index === 0}
              />
            ))}
          </ul>
        </div>
        {showBottomGradient && (
          <div className="from-background pointer-events-none absolute right-0 bottom-0 left-0 h-12 bg-linear-to-t to-transparent" />
        )}
      </div>
      {footer}
    </DocsSidebarBase>
  );
}
