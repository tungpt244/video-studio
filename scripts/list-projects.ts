import * as fs from 'node:fs';
import type { Storyboard } from '../src/core/types';
import {
  getStoryboardPath,
  listProjectSlugs,
  listRegisteredSlugs,
} from './lib/project';

function formatDuration(sb: Storyboard): string {
  const fps = sb.fps || 60;
  const transition = Math.max(0, sb.transitionFrames ?? 0);
  const sum = sb.scenes.reduce((acc, s) => acc + Math.max(1, s.durationInFrames), 0);
  const overlap = Math.max(sb.scenes.length - 1, 0) * transition;
  const totalSec = Math.max(1, sum - overlap) / fps;
  return `${totalSec.toFixed(1)}s`;
}

function main(): void {
  const projectRoot = process.cwd();
  const slugs = listProjectSlugs(projectRoot);
  const registered = listRegisteredSlugs(projectRoot);

  console.log('\n=== Video Studio Projects ===');
  if (slugs.length === 0) {
    console.log('No projects found in public/projects/.');
    console.log('Create one with: npm run new -- my-video --aspect=16:9 --theme=clean-light\n');
    return;
  }

  for (const slug of slugs) {
    const sbPath = getStoryboardPath(projectRoot, slug);
    const isReg = registered.has(slug);
    try {
      const sb = JSON.parse(fs.readFileSync(sbPath, 'utf-8')) as Storyboard;
      const aspect = sb.aspectPreset ?? `${sb.width}x${sb.height}`;
      const theme = sb.theme ?? 'dark-tech';
      const status = isReg ? 'registered' : 'unregistered';
      console.log(
        `  - ${slug} | ${aspect} | ${theme} | ${sb.scenes.length} scenes | ${formatDuration(sb)} | ${status}`
      );
    } catch {
      console.log(`  - ${slug} | [INVALID JSON] | ${isReg ? 'registered' : 'unregistered'}`);
    }
  }

  // Warn about stale entries in src/projects.ts pointing to missing folders
  const diskSet = new Set(slugs);
  const orphans = [...registered].filter((slug) => !diskSet.has(slug));
  if (orphans.length > 0) {
    console.log('\n[WARN] Registered in src/projects.ts but missing on disk:');
    for (const orphan of orphans) {
      console.log(`  - ${orphan} (run: npm run remove -- ${orphan})`);
    }
  }
  console.log('');
}

main();
