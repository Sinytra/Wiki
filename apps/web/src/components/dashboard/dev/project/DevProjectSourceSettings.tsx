'use client';

import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@repo/ui/components/form';
import { Input } from '@repo/ui/components/input';
import { Button } from '@repo/ui/components/button';
import { ExternalLinkIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { projectUpdateSourceSchema } from '@repo/shared/schemas';
import type { z } from 'zod';
import * as React from 'react';
import { useState } from 'react';
import { toast } from 'sonner';
import { useRouter } from '@repo/shared/navigation';
import clientActions from '@/lib/forms/clientActions';
import { LocaleNavLink } from '@/components/navigation/link/LocaleNavLink';
import ModrinthIcon from '@repo/ui/icons/ModrinthIcon';
import { DevProjectData } from '@sinytra/wiki-api-types';
import { FormRootError, useZodForm } from '@repo/forms/client';
import type { UseFormReturn } from 'react-hook-form';

function ProjectSourceFormBody({ form }: { form: UseFormReturn<z.infer<typeof projectUpdateSourceSchema>> }) {
  return (
    <div className="space-y-8">
      <FormField
        control={form.control}
        name="repo"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Repository URL</FormLabel>
            <FormControl>
              <Input placeholder="https://github.com/ExampleUser/ExampleMod" {...field} />
            </FormControl>
            <FormDescription>This is the address you use to clone your repository.</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="branch"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Branch</FormLabel>
            <FormControl>
              <Input placeholder="main" {...field} />
            </FormControl>
            <FormDescription>
              Primary branch name. You can specify additional branches to include in your metadata file.
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="path"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Path to documentation root</FormLabel>
            <FormControl>
              <Input placeholder="/docs" {...field} />
            </FormControl>
            <FormDescription>Path to the folder containing the metadata file.</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}

export default function DevProjectSourceSettings({ project }: { project: DevProjectData }) {
  const t = useTranslations('ProjectRegisterForm');
  const u = useTranslations('DevProjectSourceSettingsPage');
  const [canVerifyModrinth, setCanVerifyModrinth] = useState(false);
  const router = useRouter();

  const { form, action, rootError } = useZodForm({
    schema: projectUpdateSourceSchema,
    defaultValues: {
      id: project.id,
      repo: project.source_repo,
      branch: project.source_branch,
      path: project.source_path,
      is_community: false
    },
    action: async (data) => {
      let resolver: () => void = () => {};
      let rejector: () => void = () => {};
      const promise = new Promise((resolve, reject) => {
        resolver = () => resolve({});
        rejector = () => reject();
      });
      toast.promise(promise, {
        loading: 'Updating project...',
        description: t('submission.note'),
        success: 'Project updated successfully',
        error: 'Error updating project'
      });
      const resp = await clientActions.handleEditProjectFormClient(data);
      if (resp.success) {
        resolver();
      } else {
        rejector();
      }

      setCanVerifyModrinth(Boolean(resp.can_verify_mr && !resp.success && resp.error === 'ownership'));
      return resp;
    },
    onSuccess: () => {
      router.refresh();
    }
  });

  return (
    <Form {...form}>
      <form action={action} className="mt-4 flex h-full flex-col space-y-5">
        <ProjectSourceFormBody form={form} />

        <div className="ml-auto w-fit">
          <Button type="submit">{u('save')}</Button>
        </div>

        <div className="space-y-4">
          <FormRootError error={rootError} detailsLabel={t('errors.details')} />

          {canVerifyModrinth && (
            <div className="flex flex-col gap-1 rounded-md border border-brand-modrinth/70 bg-primary-alt p-3">
              <p className="flex flex-row items-start text-secondary">
                <ModrinthIcon className="mt-0.5 mr-2 inline-block h-4 w-4 shrink-0 text-brand-modrinth" />
                <span className="text-sm text-secondary">
                  {t.rich('connect_modrinth.desc', {
                    b: (chunks: React.ReactNode) => <span className="text-primary">{chunks}</span>
                  })}
                </span>
              </p>
              <div className="ml-auto">
                <LocaleNavLink href="/dev/settings" target="_blank">
                  <Button type="button" size="sm">
                    {t('connect_modrinth.settings')}
                    <ExternalLinkIcon className="ml-2 h-4 w-4" />
                  </Button>
                </LocaleNavLink>
              </div>
            </div>
          )}
        </div>
      </form>
    </Form>
  );
}
