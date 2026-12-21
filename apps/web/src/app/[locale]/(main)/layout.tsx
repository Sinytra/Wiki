import { ReactNode } from 'react';

export default function LocaleLayout({ children }: { children: ReactNode }) {

  return <div className="page-wrapper-base mx-4 flex min-h-screen flex-col sm:mx-2">{children}</div>;
}
