import { ReactNode, use } from 'react';
import LocalWatcher from './LocalWatcher';

type Params = Promise<{ locale: string }>;

export default function LocaleLayout(props: { params: Params; children: ReactNode }) {
  const params = use(props.params);
  const { children } = props;

  return (
    <div className="page-wrapper-base mx-4 flex min-h-screen flex-col sm:mx-2">
      <LocalWatcher />
      {children}
    </div>
  );
}
