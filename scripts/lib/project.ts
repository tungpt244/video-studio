import * as fs from 'node:fs';
import * as path from 'node:path';

export function normalizeSlug(raw: string): string {
  return raw
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function slugToVarName(slug: string): string {
  const camel = slug.replace(/-([a-z0-9])/gi, (_, ch: string) => ch.toUpperCase());
  const safeBase = /^[0-9]/.test(camel) ? `project${camel}` : camel;
  return `${safeBase}StoryboardRaw`;
}

export function getProjectDir(projectRoot: string, slug: string): string {
  return path.join(projectRoot, 'public', 'projects', slug);
}

export function getStoryboardPath(projectRoot: string, slug: string): string {
  return path.join(getProjectDir(projectRoot, slug), 'storyboard.json');
}

export function detectEol(content: string): '\r\n' | '\n' {
  return content.includes('\r\n') ? '\r\n' : '\n';
}

const IMPORTS_END_MARKER = '// AUTO-IMPORTS-END';
const PROJECTS_END_MARKER = '// AUTO-PROJECTS-END';

export function registerProjectInRegistry(
  projectRoot: string,
  slug: string
): { added: boolean } {
  const registryPath = path.join(projectRoot, 'src', 'projects.ts');
  if (!fs.existsSync(registryPath)) {
    throw new Error(`Project registry not found: ${registryPath}`);
  }

  const original = fs.readFileSync(registryPath, 'utf-8');
  if (
    original.includes(`registerSafe('${slug}',`) ||
    original.includes(`id: '${slug}'`)
  ) {
    return { added: false };
  }

  if (
    !original.includes(IMPORTS_END_MARKER) ||
    !original.includes(PROJECTS_END_MARKER)
  ) {
    throw new Error(
      `Missing ${IMPORTS_END_MARKER} or ${PROJECTS_END_MARKER} markers in src/projects.ts`
    );
  }

  const eol = detectEol(original);
  const varName = slugToVarName(slug);
  const importLine = `import ${varName} from '../public/projects/${slug}/storyboard.json';`;
  const entryLine = `  registerSafe('${slug}', ${varName}),`;

  let updated = original.replace(
    IMPORTS_END_MARKER,
    `${importLine}${eol}${IMPORTS_END_MARKER}`
  );
  updated = updated.replace(
    `  ${PROJECTS_END_MARKER}`,
    `${entryLine}${eol}  ${PROJECTS_END_MARKER}`
  );

  fs.writeFileSync(registryPath, updated, 'utf-8');
  return { added: true };
}

export function unregisterProjectFromRegistry(
  projectRoot: string,
  slug: string
): { removed: boolean } {
  const registryPath = path.join(projectRoot, 'src', 'projects.ts');
  if (!fs.existsSync(registryPath)) {
    return { removed: false };
  }

  const original = fs.readFileSync(registryPath, 'utf-8');
  const eol = detectEol(original);
  const escapedSlug = slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  let updated = original;

  // Remove import line referencing this project's storyboard.json
  const importRegex = new RegExp(
    `^import\\s+[A-Za-z0-9_$]+\\s+from\\s+['"]\\.\\.\\/public\\/projects\\/${escapedSlug}\\/storyboard\\.json['"];?\\r?\\n`,
    'gm'
  );
  updated = updated.replace(importRegex, '');

  // Remove registerSafe('slug', ...) entry
  const safeEntryRegex = new RegExp(
    `^[ \\t]*registerSafe\\('${escapedSlug}',\\s*[A-Za-z0-9_$]+\\),?\\r?\\n`,
    'gm'
  );
  updated = updated.replace(safeEntryRegex, '');

  // Also handle legacy object-literal entry format if present
  const legacyEntryRegex = new RegExp(
    `^[ \\t]*\\{\\r?\\n[ \\t]*id:\\s*'${escapedSlug}',\\r?\\n[ \\t]*props:[^\\n]+\\r?\\n[ \\t]*\\},?\\r?\\n`,
    'gm'
  );
  updated = updated.replace(legacyEntryRegex, '');

  if (updated === original) {
    return { removed: false };
  }

  // Normalize line endings cleanly
  const normalized = updated.replace(/\r?\n/g, eol);
  fs.writeFileSync(registryPath, normalized, 'utf-8');
  return { removed: true };
}

export function listProjectSlugs(projectRoot: string): string[] {
  const projectsRoot = path.join(projectRoot, 'public', 'projects');
  if (!fs.existsSync(projectsRoot)) {
    return [];
  }

  return fs
    .readdirSync(projectsRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .filter((slug) => fs.existsSync(getStoryboardPath(projectRoot, slug)))
    .sort();
}

export function listRegisteredSlugs(projectRoot: string): Set<string> {
  const registryPath = path.join(projectRoot, 'src', 'projects.ts');
  const result = new Set<string>();
  if (!fs.existsSync(registryPath)) {
    return result;
  }

  const content = fs.readFileSync(registryPath, 'utf-8');
  for (const match of content.matchAll(/registerSafe\('([^']+)'/g)) {
    if (match[1]) result.add(match[1]);
  }
  for (const match of content.matchAll(/id:\s*'([^']+)'/g)) {
    if (match[1]) result.add(match[1]);
  }
  return result;
}
