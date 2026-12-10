import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  getProjectDir,
  normalizeSlug,
  unregisterProjectFromRegistry,
} from './lib/project';

function main(): void {
  const args = process.argv.slice(2);
  const rawSlug = args.find((a) => !a.startsWith('--'));
  const keepFiles = args.includes('--keep-files');
  const removeOut = args.includes('--with-out');

  if (!rawSlug) {
    console.error(
      'Usage: npm run remove -- <project-slug> [--keep-files] [--with-out]'
    );
    process.exit(1);
  }

  const slug = normalizeSlug(rawSlug);
  const projectRoot = process.cwd();
  const projectDir = getProjectDir(projectRoot, slug);

  const { removed } = unregisterProjectFromRegistry(projectRoot, slug);
  let deletedDir = false;
  let deletedOutCount = 0;

  if (!keepFiles && fs.existsSync(projectDir)) {
    fs.rmSync(projectDir, { recursive: true, force: true });
    deletedDir = true;
  }

  if (removeOut) {
    const outDir = path.join(projectRoot, 'out');
    if (fs.existsSync(outDir)) {
      const targets = [
        path.join(outDir, `${slug}.mp4`),
        path.join(outDir, `${slug}-draft.mp4`),
        path.join(outDir, `${slug}-preview`),
      ];
      for (const target of targets) {
        if (fs.existsSync(target)) {
          fs.rmSync(target, { recursive: true, force: true });
          deletedOutCount++;
        }
      }
    }
  }

  if (!removed && !deletedDir && deletedOutCount === 0) {
    console.error(`Project "${slug}" was not found in src/projects.ts or public/projects/.`);
    process.exit(1);
  }

  console.log(`Removed project "${slug}":`);
  console.log(`  Registry (src/projects.ts): ${removed ? 'unregistered' : 'not present'}`);
  console.log(
    `  Project files:              ${keepFiles ? 'kept (--keep-files)' : deletedDir ? 'deleted' : 'not present'}`
  );
  if (removeOut) {
    console.log(`  Output artifacts (out/):    ${deletedOutCount} removed`);
  }
}

main();
