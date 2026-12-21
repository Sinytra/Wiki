'use client';

import * as React from 'react';
import { BookOpen, PencilRulerIcon, Settings2, UserIcon, WrenchIcon } from 'lucide-react';

import { DevSidebarMainNav } from '@/components/dashboard/dev/navigation/DevSidebarMainNav';
import { DevSidebarUser } from '@/components/dashboard/dev/navigation/DevSidebarUser';
import { Context, DevSidebarContextSwitcher } from '@/components/dashboard/dev/navigation/DevSidebarContextSwitcher';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu
} from '@repo/ui/components/sidebar';
import { useTranslations } from 'next-intl';
import DevSidebarMenuItem from '@/components/dashboard/dev/navigation/DevSidebarMenuItem';
import { UserProfile } from '@sinytra/wiki-api-types';
import type { FormActionResult } from '@repo/forms';
import usePreventBuggyScrollLock from '@repo/shared/client/usePreventBuggyScrollLock';
import { WIKI_DOCS_URL } from '@repo/shared/constants';

interface Props extends React.ComponentProps<typeof Sidebar> {
  profile: UserProfile;
  logoutAction: () => Promise<FormActionResult>;
}

export function DeveloperSidebar({ profile, logoutAction, ...props }: Props) {
  usePreventBuggyScrollLock();
  const t = useTranslations('DeveloperSidebar');

  const contexts: Context[] = [
    {
      name: t('context.personal'),
      logo: UserIcon
    }
  ];
  if (profile.role === 'admin') {
    contexts.push({
      name: t('context.admin'),
      logo: WrenchIcon,
      url: '/admin'
    });
  }

  const mainEntries = [
    {
      id: 'platform',
      name: t('groups.platform'),
      items: [
        {
          title: t('nav.documentation'),
          url: WIKI_DOCS_URL,
          icon: BookOpen,
          external: true
        },
        {
          title: t('nav.settings'),
          url: '/dev/settings',
          icon: Settings2
        }
      ]
    }
  ];

  return (
    <Sidebar
      variant="floating"
      className="sticky top-[calc(var(--nav-height))] -ml-[0.7rem] h-[94vh]"
      collapsible="offcanvas"
      {...props}
    >
      <SidebarHeader>
        <DevSidebarContextSwitcher contexts={contexts} />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup className="group-data-[collapsible=icon]:hidden">
          <SidebarGroupLabel>{t('groups.projects')}</SidebarGroupLabel>
          <SidebarMenu>
            <DevSidebarMenuItem
              url="/dev"
              matcher={/^\/dev(\/project\/.*)?$/}
              icon={PencilRulerIcon}
              title={t('nav.projects')}
            />
          </SidebarMenu>
        </SidebarGroup>

        <DevSidebarMainNav groups={mainEntries} />
      </SidebarContent>
      <SidebarFooter>
        <DevSidebarUser profile={profile} logoutAction={logoutAction} />
      </SidebarFooter>
    </Sidebar>
  );
}
