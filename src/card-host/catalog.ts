import type { GreetingCardDefinition, GreetingCardManifest } from './types';

export interface GreetingCardCatalogEntry {
  id: string;
  manifest: GreetingCardManifest;
  folderName: string;
  loadDefinition: () => Promise<GreetingCardDefinition>;
}

const manifestModules = import.meta.glob('../greeting-cards/*/manifest.json', {
  eager: true,
}) as Record<string, { default: unknown } | unknown>;

const entryModules = import.meta.glob('../greeting-cards/*/index.ts') as Record<
  string,
  () => Promise<{ greetingCardDefinition?: GreetingCardDefinition; default?: unknown }>
>;

const previewAssets = import.meta.glob('../greeting-cards/*/preview/*', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

function extractFolderName(filePath: string): string {
  const match = filePath.match(/\.\.\/greeting-cards\/([^/]+)\//);
  return match ? match[1] : '';
}

function isValidGreetingCardManifest(raw: unknown, folderName: string): raw is GreetingCardManifest {
  if (!raw || typeof raw !== 'object') return false;
  const m = raw as Record<string, unknown>;
  return (
    typeof m.id === 'string' &&
    m.id === folderName &&
    typeof m.name === 'string' &&
    m.name.trim().length > 0 &&
    Array.isArray(m.sourceCards) &&
    typeof m.version === 'string'
  );
}

const discoveredCards = new Map<string, GreetingCardCatalogEntry>();

for (const [manifestPath, moduleExport] of Object.entries(manifestModules)) {
  const folderName = extractFolderName(manifestPath);
  if (!folderName) continue;

  const rawManifest =
    moduleExport && typeof moduleExport === 'object' && 'default' in moduleExport
      ? (moduleExport as { default: unknown }).default
      : moduleExport;

  if (!isValidGreetingCardManifest(rawManifest, folderName)) {
    console.error(`[GreetingCardAutoDiscovery] Invalid manifest in "${folderName}"`);
    continue;
  }

  const expectedEntryPath = `../greeting-cards/${folderName}/index.ts`;
  const loadModule = entryModules[expectedEntryPath];
  if (!loadModule) {
    console.warn(`[GreetingCardAutoDiscovery] Missing index.ts in "${folderName}"`);
    continue;
  }

  const manifest: GreetingCardManifest = { ...rawManifest };
  const thumbnailKey = `../greeting-cards/${folderName}/preview/thumbnail.webp`;
  const fallbackKey = `../greeting-cards/${folderName}/preview/fallback.svg`;
  if (previewAssets[thumbnailKey]) {
    manifest.thumbnail = previewAssets[thumbnailKey];
  } else if (previewAssets[fallbackKey]) {
    manifest.thumbnail = previewAssets[fallbackKey];
  }
  if (previewAssets[fallbackKey]) manifest.fallback = previewAssets[fallbackKey];

  discoveredCards.set(manifest.id, {
    id: manifest.id,
    manifest,
    folderName,
    loadDefinition: async () => {
      const mod = await loadModule();
      if (!mod.greetingCardDefinition) {
        throw new Error(`Greeting card "${folderName}" does not export greetingCardDefinition`);
      }
      return mod.greetingCardDefinition;
    },
  });
}

export function getGreetingCards(): GreetingCardCatalogEntry[] {
  return Array.from(discoveredCards.values()).sort((a, b) => {
    const numA = parseInt(a.id.match(/(\d+)$/)?.[1] ?? '999', 10);
    const numB = parseInt(b.id.match(/(\d+)$/)?.[1] ?? '999', 10);
    if (numA !== numB) return numA - numB;
    return a.id.localeCompare(b.id);
  });
}

export function getGreetingCardById(id: string): GreetingCardCatalogEntry | undefined {
  return discoveredCards.get(id);
}

export async function loadGreetingCardDefinition(
  id: string
): Promise<GreetingCardDefinition | undefined> {
  const entry = discoveredCards.get(id);
  if (!entry) return undefined;
  return entry.loadDefinition();
}
