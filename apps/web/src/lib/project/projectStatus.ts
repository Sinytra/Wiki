import {
  AlertCircleIcon,
  CircleCheckIcon,
  GlobeIcon,
  HelpCircleIcon,
  Link2Icon,
  LoaderCircleIcon,
  LockIcon,
  MoonIcon,
  TriangleAlertIcon,
  XIcon,
  type LucideIcon
} from 'lucide-react';
import type { ProjectIssueLevel, ProjectStatus, ProjectVisibility } from '@sinytra/wiki-api-types';

export interface ProjectStatusStyle {
  text: string;
  icon: LucideIcon;
  iconClass?: string;
}

export const projectStatusStyles: Record<ProjectStatus | 'unknown', ProjectStatusStyle> = {
  inactive: { text: 'text-secondary', icon: MoonIcon },
  healthy: { text: 'text-success', icon: CircleCheckIcon },
  at_risk: { text: 'text-destructive', icon: AlertCircleIcon },
  loading: { text: 'text-warning', icon: LoaderCircleIcon, iconClass: 'animate-spin' },
  error: { text: 'text-destructive', icon: XIcon },
  unknown: { text: 'text-secondary', icon: HelpCircleIcon }
};

export const projectVisibilityStyles: Record<ProjectVisibility, ProjectStatusStyle> = {
  public: { text: 'text-secondary', icon: GlobeIcon },
  unlisted: { text: 'text-secondary', icon: Link2Icon },
  private: { text: 'text-secondary', icon: LockIcon }
};

export const projectIssueLevelStyles: Record<
  ProjectIssueLevel,
  { text: string; bg: string; bgHover: string; icon: LucideIcon }
> = {
  error: {
    text: 'text-destructive',
    bg: 'border-destructive bg-destructive-soft/50',
    bgHover: 'hover:bg-destructive-soft/70',
    icon: AlertCircleIcon
  },
  warning: {
    text: 'text-warning',
    bg: 'border-warning/80 bg-warning-soft/50',
    bgHover: 'hover:bg-warning-soft/70',
    icon: TriangleAlertIcon
  }
};

export type ProjectIssueStats = { [key in ProjectIssueLevel]?: number };

export function getProjectIssueLevel(stats: ProjectIssueStats | null | undefined): ProjectIssueLevel | null {
  return (stats?.error ?? 0) > 0 ? 'error' : (stats?.warning ?? 0) > 0 ? 'warning' : null;
}
