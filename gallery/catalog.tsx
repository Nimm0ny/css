import type {
  ComponentPreviewSpec,
  ComponentVariantSpec,
} from '../src/components/SchedulePaymentCard/SchedulePaymentCard.preview';
import registryData from '../registry.json';

export type CatalogCategory = 'motion' | 'primitives' | 'charts' | 'studies';

export interface ComponentCatalogItem {
  kind: 'component';
  issue: string;
  name: string;
  titleZh: string;
  category: CatalogCategory;
  tags: readonly string[];
  description: string;
  files: readonly string[];
  cssVars: readonly string[];
  dependencies: readonly string[];
  previewScale: number;
  variants: readonly ComponentVariantSpec[];
  loadSources: () => Promise<{ tsx: string; css: string }>;
}

export interface StudyCatalogItem {
  kind: 'study';
  issue: string;
  slug: string;
  name: string;
  titleZh: string;
  category: 'studies';
  tags: readonly string[];
  description: string;
  files: readonly string[];
  cssVars: readonly string[];
  html: string;
  css: string;
}

export type CatalogItem = ComponentCatalogItem | StudyCatalogItem;

interface RawComponentMeta {
  issue: string;
  name: string;
  titleZh: string;
  category: CatalogCategory;
  tags: string[];
  description: string;
  cssVars: string[];
  dependencies: string[];
}

interface RawStudyMeta {
  issue: string;
  slug: string;
  name: string;
  titleZh: string;
  category: 'studies';
  tags: string[];
  description: string;
}

const componentMetaModules = import.meta.glob<{ default: RawComponentMeta }>(
  '../src/components/*/*.meta.json',
  { eager: true },
);

const componentPreviewModules = import.meta.glob<{ previewConfig: ComponentPreviewSpec }>(
  '../src/components/*/*.preview.tsx',
  { eager: true },
);

const componentRawModules = import.meta.glob<string>(
  '../src/components/**/*.{tsx,css}',
  { eager: false, query: '?raw', import: 'default' },
);

const studyMetaModules = import.meta.glob<{ default: RawStudyMeta }>(
  '../src/studies/*/study.meta.json',
  { eager: true },
);

const studyHtmlModules = import.meta.glob<string>('../src/studies/*/study.html', {
  eager: true,
  query: '?raw',
  import: 'default',
});

const studyCssModules = import.meta.glob<string>('../src/studies/*/study.css', {
  eager: true,
  query: '?raw',
  import: 'default',
});

function getFolderName(path: string, marker: string): string {
  const idx = path.indexOf(marker);
  if (idx === -1) return '';
  const rest = path.slice(idx + marker.length);
  return rest.split('/')[0] ?? '';
}

const registryFilesByName = new Map<string, readonly string[]>(
  registryData.items.map((item) => [item.name, item.files]),
);

const discoveredComponents: ComponentCatalogItem[] = Object.entries(componentMetaModules).map(
  ([metaPath, mod]) => {
    const meta = mod.default;
    const folder = getFolderName(metaPath, '/components/');
    const previewKey = Object.keys(componentPreviewModules).find(
      (k) => getFolderName(k, '/components/') === folder,
    );
    const preview = previewKey
      ? componentPreviewModules[previewKey].previewConfig
      : {
          previewScale: 1,
          variants: [
            {
              id: 'default',
              label: '默认',
              render: () => <div>{meta.name}</div>,
            },
          ],
        };
    const files = registryFilesByName.get(meta.name) ?? [];

    const loadSources = async (): Promise<{ tsx: string; css: string }> => {
      const folderPrefix = `../src/components/${folder}/`;
      const tsxKeys = Object.keys(componentRawModules)
        .filter((k) => k.startsWith(folderPrefix) && k.endsWith('.tsx') && !k.endsWith('.preview.tsx'))
        .sort();
      const cssKeys = Object.keys(componentRawModules)
        .filter((k) => k.startsWith(folderPrefix) && k.endsWith('.css'))
        .sort();

      const tsxParts = await Promise.all(tsxKeys.map((k) => componentRawModules[k]()));
      const cssParts = await Promise.all(cssKeys.map((k) => componentRawModules[k]()));
      return {
        tsx: tsxParts.join('\n\n'),
        css: cssParts.join('\n\n'),
      };
    };

    return {
      kind: 'component',
      issue: meta.issue,
      name: meta.name,
      titleZh: meta.titleZh,
      category: meta.category,
      tags: meta.tags,
      description: meta.description,
      files,
      cssVars: meta.cssVars,
      dependencies: meta.dependencies,
      previewScale: preview.previewScale,
      variants: preview.variants,
      loadSources,
    };
  },
);

const discoveredStudies: StudyCatalogItem[] = Object.entries(studyMetaModules).map(
  ([metaPath, mod]) => {
    const meta = mod.default;
    const folder = getFolderName(metaPath, '/studies/');
    const htmlKey = `../src/studies/${folder}/study.html`;
    const cssKey = `../src/studies/${folder}/study.css`;

    return {
      kind: 'study',
      issue: meta.issue,
      slug: meta.slug || folder,
      name: meta.name,
      titleZh: meta.titleZh,
      category: 'studies',
      tags: meta.tags,
      description: meta.description,
      files: [
        `src/studies/${folder}/study.html`,
        `src/studies/${folder}/study.css`,
        `src/studies/${folder}/study.meta.json`,
      ],
      cssVars: [],
      html: studyHtmlModules[htmlKey] ?? '',
      css: studyCssModules[cssKey] ?? '',
    };
  },
);

export const CATEGORY_LABELS: Record<CatalogCategory, string> = {
  motion: '动效交互',
  primitives: '基础原语',
  charts: '数据图表',
  studies: 'CSS 碎片',
};

export const CATALOG_ITEMS: readonly CatalogItem[] = [
  ...discoveredComponents,
  ...discoveredStudies,
].sort((a, b) => a.issue.localeCompare(b.issue));
