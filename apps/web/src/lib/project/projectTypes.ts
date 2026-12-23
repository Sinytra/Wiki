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

export interface ProjectLoader {
  name: string;
  // File in public/static/loaders
  logo?: string;
  // Drawn in the color of the loader
  monochrome?: boolean;
}

export const ProjectLoaders: Record<string, ProjectLoader> = {
  fabric: { name: 'Fabric', logo: 'fabric.png' },
  forge: { name: 'Forge', logo: 'forge.svg', monochrome: true },
  neoforge: { name: 'NeoForge', logo: 'neoforge.png' },
  quilt: { name: 'Quilt', logo: 'quilt.png' },
  'legacy-fabric': { name: 'Legacy Fabric', logo: 'legacy-fabric.png' },
  babric: { name: 'Babric', logo: 'fabric.png' },
  'bta-babric': { name: 'BTA (Babric)', logo: 'fabric.png' },
  ornithe: { name: 'Ornithe' },
  liteloader: { name: 'LiteLoader', logo: 'liteloader.png' },
  rift: { name: 'Rift' },
  nilloader: { name: 'NilLoader' },
  modloader: { name: "Risugami's ModLoader" },
  cauldron: { name: 'Cauldron' },
  bukkit: { name: 'Bukkit', logo: 'bukkit.png' },
  spigot: { name: 'Spigot', logo: 'spigot.png', monochrome: true },
  paper: { name: 'Paper', logo: 'paper.svg', monochrome: true },
  purpur: { name: 'Purpur', logo: 'purpur.svg' },
  folia: { name: 'Folia', logo: 'folia.svg', monochrome: true },
  sponge: { name: 'Sponge', logo: 'sponge.svg' },
  bungeecord: { name: 'BungeeCord' },
  velocity: { name: 'Velocity', logo: 'velocity.svg', monochrome: true },
  waterfall: { name: 'Waterfall', logo: 'waterfall.svg', monochrome: true },
  geyser: { name: 'Geyser', logo: 'geyser.png' },
  iris: { name: 'Iris', logo: 'iris.png' },
  optifine: { name: 'OptiFine', logo: 'optifine.png' },
  canvas: { name: 'Canvas' }
};

export const ProjectTypeIcons: { [key in ProjectType]: ComponentType<{ className?: string }> } = {
  mod: BoxIcon,
  modpack: PackageOpenIcon,
  resourcepack: PaintbrushIcon,
  datapack: BracesIcon,
  shader: SwatchBookIcon,
  plugin: UnplugIcon
};
