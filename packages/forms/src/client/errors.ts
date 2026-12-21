'use client';

import { useTranslations } from 'next-intl';
import { FormErrorTranslator, isProjectErrorBody } from '../index';

type MessageTranslator = ((key: string) => string) & { has: (key: string) => boolean };

export function useFormErrorTranslator(): FormErrorTranslator {
  const t = useTranslations('FormActions') as unknown as MessageTranslator;
  const p = useTranslations('ProjectError') as unknown as MessageTranslator;

  return (error, data) => {
    const formKey = `errors.${error}`;
    if (t.has(formKey)) {
      return t(formKey);
    }
    if (isProjectErrorBody(data) && p.has(error)) {
      return p(error);
    }
    return t('errors.unknown');
  };
}
