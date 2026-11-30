import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const COMPONENTS_DIR = resolve(ROOT, 'src/components');
const STUDIES_DIR = resolve(ROOT, 'src/studies');
const INDEX_FILE = resolve(ROOT, 'src/index.ts');
const REGISTRY_FILE = resolve(ROOT, 'registry.json');

const SOFT_LINE_LIMIT = 400;
const HARD_LINE_LIMIT = 500;
const MAX_LINE_CHARS = 260;

function walkFiles(dir) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full));
    } else {
      out.push(full);
    }
  }
  return out;
}

function checkSourceQuality(files, errors, warnings) {
  for (const file of files) {
    const rel = relative(ROOT, file).replace(/\\/g, '/');
    if (!/\.(ts|tsx|css)$/.test(rel)) continue;

    const text = readFileSync(file, 'utf8');
    const lines = text.split('\n');

    if (lines.length > HARD_LINE_LIMIT) {
      errors.push(`${rel}: ${lines.length} lines exceeds hard limit ${HARD_LINE_LIMIT}`);
    } else if (lines.length > SOFT_LINE_LIMIT) {
      warnings.push(`${rel}: ${lines.length} lines exceeds soft limit ${SOFT_LINE_LIMIT}`);
    }

    for (let i = 0; i < lines.length; i++) {
      if (lines[i].length > MAX_LINE_CHARS) {
        errors.push(`${rel}:${i + 1} line exceeds ${MAX_LINE_CHARS} chars`);
      }
    }

    const strippedStrings = text.replace(/(['"`])(?:\\.|(?!\1).)*\1/g, '$1$1');
    if (/\/\*|^\s*\/\//m.test(strippedStrings)) {
      errors.push(`${rel}: contains natural-language comment`);
    }

    if (rel.endsWith('.css') && rel !== 'src/styles/tokens.css') {
      if (/(#[0-9a-fA-F]{3,8}|rgba?\(|oklch\()/i.test(text)) {
        errors.push(`${rel}: contains raw color literal outside tokens.css`);
      }
      if (
        (rel.startsWith('src/components/') || rel.startsWith('gallery/')) &&
        !text.includes('@layer recipes')
      ) {
        errors.push(`${rel}: must wrap styles inside @layer recipes`);
      }
    }
  }
}

function collectComponents(errors) {
  const indexContent = readFileSync(INDEX_FILE, 'utf8');
  const prefixes = new Map();
  const entries = [];

  for (const dirEntry of readdirSync(COMPONENTS_DIR, { withFileTypes: true })) {
    if (!dirEntry.isDirectory()) continue;
    const name = dirEntry.name;
    const dir = join(COMPONENTS_DIR, name);
    const metaPath = join(dir, `${name}.meta.json`);
    const previewPath = join(dir, `${name}.preview.tsx`);

    if (!existsSync(metaPath)) {
      errors.push(`src/components/${name}: missing ${name}.meta.json`);
      continue;
    }
    if (!existsSync(previewPath)) {
      errors.push(`src/components/${name}: missing ${name}.preview.tsx`);
    }
    if (!new RegExp(`export\\s*\\{[^}]*\\b${name}\\b`).test(indexContent)) {
      errors.push(`src/index.ts: missing named export for ${name}`);
    }

    const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
    if (meta.classPrefix) {
      const prev = prefixes.get(meta.classPrefix);
      if (prev) {
        errors.push(`Duplicate classPrefix "${meta.classPrefix}" in ${name} and ${prev}`);
      } else {
        prefixes.set(meta.classPrefix, name);
      }
    }

    const files = walkFiles(dir)
      .map((f) => relative(ROOT, f).replace(/\\/g, '/'))
      .filter((f) => !f.endsWith('.preview.tsx') && !f.endsWith('.meta.json'))
      .sort();

    entries.push({
      issue: meta.issue,
      kind: 'component',
      name: meta.name,
      titleZh: meta.titleZh,
      category: meta.category,
      tags: meta.tags,
      description: meta.description,
      files,
      cssVars: meta.cssVars ?? [],
      dependencies: meta.dependencies ?? [],
    });
  }

  return entries;
}

function collectStudies(errors) {
  const entries = [];
  if (!existsSync(STUDIES_DIR)) return entries;

  for (const dirEntry of readdirSync(STUDIES_DIR, { withFileTypes: true })) {
    if (!dirEntry.isDirectory()) continue;
    const slug = dirEntry.name;
    const dir = join(STUDIES_DIR, slug);
    const metaPath = join(dir, 'study.meta.json');
    const htmlPath = join(dir, 'study.html');
    const cssPath = join(dir, 'study.css');

    if (!existsSync(metaPath) || !existsSync(htmlPath) || !existsSync(cssPath)) {
      errors.push(`src/studies/${slug}: must contain study.meta.json, study.html, study.css`);
      continue;
    }

    const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
    entries.push({
      issue: meta.issue,
      kind: 'study',
      slug: meta.slug || slug,
      name: meta.name,
      titleZh: meta.titleZh,
      category: 'studies',
      tags: meta.tags ?? [],
      description: meta.description ?? '',
      files: [
        `src/studies/${slug}/study.html`,
        `src/studies/${slug}/study.css`,
        `src/studies/${slug}/study.meta.json`,
      ],
      cssVars: [],
      dependencies: [],
    });
  }

  return entries;
}

const errors = [];
const warnings = [];

checkSourceQuality(walkFiles(resolve(ROOT, 'src/components')), errors, warnings);
checkSourceQuality(walkFiles(resolve(ROOT, 'src/styles')), errors, warnings);
checkSourceQuality(walkFiles(resolve(ROOT, 'gallery')), errors, warnings);

const components = collectComponents(errors);
const studies = collectStudies(errors);
const allItems = [...components, ...studies].sort((a, b) => a.issue.localeCompare(b.issue));

const seenIssues = new Map();
for (const item of allItems) {
  const existing = seenIssues.get(item.issue);
  if (existing) {
    errors.push(`Duplicate issue "${item.issue}" between ${existing} and ${item.name}`);
  } else {
    seenIssues.set(item.issue, item.name);
  }
}

const registryPayload = {
  $schema: 'https://nimm0ny.dev/schemas/css-registry-v1.json',
  name: '@nimm0ny/css',
  version: '0.1.0',
  stylesEntry: 'src/styles/index.css',
  tokensEntry: 'src/styles/tokens.css',
  themes: ['light', 'paper', 'dark'],
  items: allItems,
};

const formattedRegistry = `${JSON.stringify(registryPayload, null, 2)}\n`;
const checkOnly = process.argv.includes('--check');

if (checkOnly) {
  const current = existsSync(REGISTRY_FILE) ? readFileSync(REGISTRY_FILE, 'utf8') : '';
  if (current !== formattedRegistry) {
    errors.push('registry.json is out of sync; run "pnpm gate" to regenerate');
  }
} else {
  writeFileSync(REGISTRY_FILE, formattedRegistry);
}

for (const w of warnings) {
  console.warn(`WARN: ${w}`);
}

if (errors.length > 0) {
  for (const err of errors) {
    console.error(`ERROR: ${err}`);
  }
  process.exit(1);
}

console.log(`GATE_OK (${components.length} components, ${studies.length} studies)`);
