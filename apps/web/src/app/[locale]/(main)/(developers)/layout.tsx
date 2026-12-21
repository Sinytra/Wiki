import { ReactNode } from 'react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  robots: { index: false, follow: true }
};

export default async function DevelopersLayout({ children }: { children: ReactNode }) {

  return (
    <div className="page-wrapper-ext mx-1 flex w-full flex-col items-center">
      <div className="w-full max-w-5xl">{children}</div>
    </div>
  );
}
