import type { ReactNode } from 'react';

export default function DocsSimpleHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="w-full border-b border-tertiary px-0 pt-1 pb-2 sm:hidden">
      <h1 className="text-center text-lg font-bold">{children}</h1>
    </header>
  );
}
