import { time } from '@repo/shared/constants';

const gameVersionsUrl = 'https://api.modrinth.com/v2/tag/game_version';
const versionPattern = /^(\d+)\.(\d+)(?:\.(\d+))?(.*)$/;

interface GameVersion {
  version: string;
  version_type: string;
}

interface ParsedVersion {
  major: string;
  numbers: [number, number, number];
  suffix: string;
}

function parseVersion(version: string): ParsedVersion | null {
  const match = versionPattern.exec(version);
  if (!match) {
    return null;
  }
  return {
    major: `${match[1]}.${match[2]}`,
    numbers: [Number(match[1]), Number(match[2]), Number(match[3] ?? 0)],
    suffix: match[4] ?? ''
  };
}

function compareGameVersions(a: string, b: string): number {
  const first = parseVersion(a);
  const second = parseVersion(b);
  if (!first || !second) {
    return first ? 1 : second ? -1 : a.localeCompare(b, 'en', { numeric: true });
  }

  const index = first.numbers.findIndex((n, i) => n !== second.numbers[i]);
  if (index !== -1) {
    return first.numbers[index]! - second.numbers[index]!;
  }
  if (!first.suffix || !second.suffix) {
    return first.suffix ? -1 : second.suffix ? 1 : 0;
  }
  return first.suffix.localeCompare(second.suffix, 'en', { numeric: true });
}

export function sortGameVersions(versions: string[]): string[] {
  return [...new Set(versions)].sort(compareGameVersions);
}

export async function getReleasedGameVersions(): Promise<string[]> {
  try {
    const response = await fetch(gameVersionsUrl, {
      cache: 'force-cache',
      next: { revalidate: time.ONE_DAY }
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch game versions: ${response.status}`);
    }
    const versions = (await response.json()) as GameVersion[];
    return versions.filter((v) => v.version_type === 'release').map((v) => v.version);
  } catch (error) {
    console.error('Error fetching game versions', error);
    return [];
  }
}

function groupByMajor(versions: string[]): Map<string, string[]> {
  const groups = new Map<string, string[]>();
  for (const version of versions) {
    const { major } = parseVersion(version)!;
    groups.set(major, [...(groups.get(major) ?? []), version]);
  }
  return groups;
}

function isRelease(version: string): boolean {
  return parseVersion(version)?.suffix === '';
}

export function formatGameVersions(versions: string[], released: string[]): string[] {
  const sorted = sortGameVersions(versions);
  const releases = sorted.filter(isRelease);
  if (releases.length === 0) {
    return sorted.reverse();
  }

  const known = groupByMajor(sortGameVersions([...released.filter(isRelease), ...releases]));
  const labels = [...groupByMajor(releases)].flatMap(([major, supported]) => {
    const all = known.get(major)!;
    if (released.length > 0 && all.length > 1 && all.length === supported.length) {
      return [`${major}.x`];
    }

    const ranges: string[][] = [];
    for (const version of supported) {
      const range = ranges.at(-1);
      if (released.length > 0 && range && all.indexOf(range.at(-1)!) === all.indexOf(version) - 1) {
        range.push(version);
      } else {
        ranges.push([version]);
      }
    }
    return ranges.map((range) => (range.length > 1 ? `${range[0]}–${range.at(-1)}` : range[0]!));
  });

  const newest = sorted.at(-1)!;
  return (isRelease(newest) ? labels : [...labels, newest]).reverse();
}
