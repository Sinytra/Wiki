import {
  ArchiveIcon,
  BiohazardIcon,
  BookIcon,
  BoxIcon,
  BracesIcon,
  BriefcaseIcon,
  BugIcon,
  BugOffIcon,
  CarrotIcon,
  CircuitBoardIcon,
  CompassIcon,
  DollarSignIcon,
  EarthIcon,
  FileQuestionIcon,
  Gamepad2Icon,
  GraduationCapIcon,
  HardDriveIcon,
  HouseIcon,
  MapIcon,
  MessageCircleIcon,
  PackageOpenIcon,
  PaintbrushIcon,
  PawPrint,
  PuzzleIcon,
  ServerIcon,
  ShirtIcon,
  SlidersVerticalIcon,
  SwatchBookIcon,
  SwordsIcon,
  TruckIcon,
  UnplugIcon,
  WandIcon,
  ZapIcon
} from 'lucide-react';
import CurseForgeIcon from '@repo/ui/icons/CurseForgeIcon';
import ModrinthIcon from '@repo/ui/icons/ModrinthIcon';
import type { ComponentType } from 'react';
import { ProjectPlatform } from '@repo/shared/types/platform';
import { ProjectType } from '@sinytra/wiki-api-types';

export const ProjectHostingPlatforms: {
  [key in ProjectPlatform]: { name: string; icon: ComponentType<{ className?: string }> };
} = {
  curseforge: { name: 'CurseForge', icon: CurseForgeIcon },
  modrinth: { name: 'Modrinth', icon: ModrinthIcon }
};

export const ProjectCategories: { [key: string]: ComponentType<{ className?: string }> } = {
  // Modrinth tags
  adventure: CompassIcon,
  cursed: BugIcon,
  decoration: HouseIcon,
  economy: DollarSignIcon,
  equipment: SwordsIcon,
  food: CarrotIcon,
  'game-mechanics': SlidersVerticalIcon,
  library: BookIcon,
  magic: WandIcon,
  management: ServerIcon,
  minigame: Gamepad2Icon,
  mobs: PawPrint,
  optimization: ZapIcon,
  social: MessageCircleIcon,
  storage: ArchiveIcon,
  technology: HardDriveIcon,
  transportation: TruckIcon,
  utility: BriefcaseIcon,
  worldgen: EarthIcon,
  // CurseForge tags
  'server-utility': ServerIcon,
  'armor-weapons-tools': SwordsIcon,
  'library-api': BookIcon,
  'adventure-rpg': CompassIcon,
  'world-gen': EarthIcon,
  cosmetic: ShirtIcon,
  // 'magic'
  // 'storage'
  'mc-food': CarrotIcon,
  performance: ZapIcon,
  'map-information': MapIcon,
  'bug-fixes': BugOffIcon,
  'mc-addons': PuzzleIcon,
  education: GraduationCapIcon,
  // 'technology'
  'mc-miscellaneous': FileQuestionIcon,
  redstone: CircuitBoardIcon,
  'utility-qol': BriefcaseIcon,
  'mc-creator': BiohazardIcon
};

export const ProjectTypeIcons: { [key in ProjectType]: ComponentType<{ className?: string }> } = {
  mod: BoxIcon,
  modpack: PackageOpenIcon,
  resourcepack: PaintbrushIcon,
  datapack: BracesIcon,
  shader: SwatchBookIcon,
  plugin: UnplugIcon
};
