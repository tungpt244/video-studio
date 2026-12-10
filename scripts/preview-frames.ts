import * as fs from 'node:fs';
import * as path from 'node:path';
import type { Storyboard } from '../src/core/types';
import { runRemotion } from './lib/exec';
import { getStoryboardPath, normalizeSlug } from './lib/project';

function main(): void {
  const args = process.argv.slice(2);
  const rawSlug = args.find((a) => !a.startsWith('--'));
  const passthroughArgs = args.filter((a) => a.startsWith('--'));

  if (!rawSlug) {
    console.error('Usage: npm run preview:frames -- <project-slug>');
    process.exit(1);
  }

  const slug = normalizeSlug(rawSlug);
  const projectRoot = process.cwd();
  const storyboardAbsPath = getStoryboardPath(projectRoot, slug);
  const storyboardRelPath = path.relative(projectRoot, storyboardAbsPath);

  if (!fs.existsSync(storyboardAbsPath)) {
    console.error(`Storyboard not found: ${storyboardAbsPath}`);
    process.exit(1);
  }

  const storyboard = JSON.parse(
    fs.readFileSync(storyboardAbsPath, 'utf-8')
  ) as Storyboard;

  if (!storyboard.scenes || storyboard.scenes.length === 0) {
    console.error(`Storyboard "${slug}" has no scenes to preview.`);
    process.exit(1);
  }

  const transition = Math.max(0, storyboard.transitionFrames ?? 0);
  const sumFrames = storyboard.scenes.reduce(
    (acc, scene) => acc + Math.max(1, scene.durationInFrames),
    0
  );
  const totalOverlap = Math.max(storyboard.scenes.length - 1, 0) * transition;
  const maxFrame = Math.max(0, sumFrames - totalOverlap - 1);

  let cursor = 0;
  const sceneFrameMap: Array<{ id: string; frame: number }> = [];
  const uniqueFrames: number[] = [];
  const seen = new Set<number>();

  for (const scene of storyboard.scenes) {
    const dur = Math.max(1, scene.durationInFrames);
    const mid = Math.min(maxFrame, Math.max(0, cursor + Math.floor(dur / 2)));
    sceneFrameMap.push({ id: scene.id, frame: mid });
    if (!seen.has(mid)) {
      seen.add(mid);
      uniqueFrames.push(mid);
    }
    cursor = Math.max(0, cursor + Math.max(1, dur - transition));
  }

  const outRelDir = path.join('out', `${slug}-preview`);
  const outAbsDir = path.join(projectRoot, outRelDir);

  // Clean stale PNGs from previous runs so visual inspection never mixes old & new frames.
  if (fs.existsSync(outAbsDir)) {
    for (const file of fs.readdirSync(outAbsDir)) {
      if (file.endsWith('.png')) {
        fs.rmSync(path.join(outAbsDir, file), { force: true });
      }
    }
  } else {
    fs.mkdirSync(outAbsDir, { recursive: true });
  }

  console.log(
    `Rendering ${uniqueFrames.length} preview frame(s) for "${slug}" -> ${outRelDir}:`
  );
  for (const entry of sceneFrameMap) {
    console.log(`  - ${entry.id} -> frame ${entry.frame}`);
  }

  const result = runRemotion(
    [
      'render',
      'src/index.ts',
      'StudioVideo',
      outRelDir,
      '--sequence',
      `--props=${storyboardRelPath}`,
      `--frames=${uniqueFrames.join(',')}`,
      '--image-format=png',
      ...passthroughArgs,
    ],
    {
      cwd: projectRoot,
      stdio: 'inherit',
    }
  );

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }

  console.log(`Preview frames ready: ${outAbsDir}`);
}

main();
