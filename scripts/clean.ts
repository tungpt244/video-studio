import * as fs from 'node:fs';
import * as path from 'node:path';
import { normalizeSlug } from './lib/project';

function main(): void {
  const args = process.argv.slice(2);
  const slugArg = args.find((a) => a.startsWith('--slug='));
  const cleanAll = args.includes('--all');
  const projectRoot = process.cwd();
  const outDir = path.join(projectRoot, 'out');

  let removedCount = 0;

  if (slugArg) {
    const slug = normalizeSlug(slugArg.slice('--slug='.length));
    const targets = [
      path.join(outDir, `${slug}.mp4`),
      path.join(outDir, `${slug}-draft.mp4`),
      path.join(outDir, `${slug}-preview`),
    ];
    for (const target of targets) {
      if (fs.existsSync(target)) {
        fs.rmSync(target, { recursive: true, force: true });
        console.log(`Removed ${path.relative(projectRoot, target)}`);
        removedCount++;
      }
    }
  } else if (fs.existsSync(outDir)) {
    for (const entry of fs.readdirSync(outDir)) {
      const target = path.join(outDir, entry);
      fs.rmSync(target, { recursive: true, force: true });
      console.log(`Removed ${path.relative(projectRoot, target)}`);
      removedCount++;
    }
  }

  if (cleanAll) {
    const projectsRoot = path.join(projectRoot, 'public', 'projects');
    if (fs.existsSync(projectsRoot)) {
      for (const entry of fs.readdirSync(projectsRoot, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        const cacheFile = path.join(
          projectsRoot,
          entry.name,
          'audio',
          '.tts-cache.json'
        );
        if (fs.existsSync(cacheFile)) {
          fs.rmSync(cacheFile, { force: true });
          console.log(`Removed ${path.relative(projectRoot, cacheFile)}`);
          removedCount++;
        }
      }
    }
  }

  if (removedCount === 0) {
    console.log('Workspace output artifacts are already clean.');
  } else {
    console.log(`Cleaned ${removedCount} artifact(s).`);
  }
}

main();
