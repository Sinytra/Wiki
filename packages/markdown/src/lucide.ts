let lucidePromise: Promise<typeof import('lucide-react')> | null = null;

function loadLucide() {
  lucidePromise ??= import('lucide-react');
  return lucidePromise;
}

function findIconNames(source: string): string[] {
  const names = new Set<string>();
  const pattern = /<([A-Z][A-Za-z0-9]*Icon)(?=[\s/>])/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(source)) !== null) {
    names.add(match[1]!);
  }
  return [...names];
}

async function collectIcons(source: string): Promise<Record<string, unknown>> {
  const names = findIconNames(source);
  if (names.length === 0) {
    return {};
  }

  const lucide = await loadLucide();
  const icons: Record<string, unknown> = {};
  for (const name of names) {
    const icon = (lucide as Record<string, unknown>)[name];
    if (icon != null) {
      icons[name] = icon;
    }
  }
  return icons;
}

export default {
  collectIcons
};
