import * as fs from 'node:fs';
import * as path from 'node:path';
import { spawnSync } from 'node:child_process';
import type { Storyboard } from '../src/core/types';

function main(): void {
  const slug = process.argv[2];
  if (!slug) {
    console.error('Usage: pnpm preview:frames <project-slug>');
    process.exit(1);
  }

  const projectRoot = process.cwd();
  const storyboardRelPath = path.join('public', 'projects', slug, 'storyboard.json');
  const storyboardAbsPath = path.join(projectRoot, storyboardRelPath);

  if (!fs.existsSync(storyboardAbsPath)) {
    console.error(`Storyboard not found: ${storyboardAbsPath}`);
    process.exit(1);
  }

  const storyboard = JSON.parse(
    fs.readFileSync(storyboardAbsPath, 'utf-8')
  ) as Storyboard;

  const transition = Math.max(0, storyboard.transitionFrames || 0);
  let cursor = 0;
  const midFrames: number[] = [];

  for (const scene of storyboard.scenes) {
    const dur = Math.max(1, scene.durationInFrames);
    midFrames.push(cursor + Math.floor(dur / 2));
    cursor += dur - transition;
  }

  const outDir = path.join('out', `${slug}-preview`);
  console.log(
    `Rendering ${midFrames.length} preview frames for "${slug}" (${midFrames.join(',')}) -> ${outDir}...`
  );

  const result = spawnSync(
    'npx',
    [
      'remotion',
      'render',
      'src/index.ts',
      'StudioVideo',
      outDir,
      `--props=${storyboardRelPath}`,
      `--frames=${midFrames.join(',')}`,
      '--image-format=png',
    ],
    {
      cwd: projectRoot,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    }
  );

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }

  console.log(`Preview frames ready: ${path.join(projectRoot, outDir)}`);
}

main();
