import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { spawnSync } from 'node:child_process';
import type { Storyboard } from '../src/core/types';

function toEven(value: number): number {
  const rounded = Math.round(value);
  return rounded % 2 === 0 ? rounded : rounded - 1;
}

function main(): void {
  const args = process.argv.slice(2);
  const isFinal = args.includes('--final');
  const isDraft = !isFinal;
  const slug = args.find((a) => !a.startsWith('--'));

  if (!slug) {
    console.error('Usage: pnpm render:video <project-slug> [--final]');
    process.exit(1);
  }

  const projectRoot = process.cwd();
  const storyboardRelPath = path.join('public', 'projects', slug, 'storyboard.json');
  const storyboardAbsPath = path.join(projectRoot, storyboardRelPath);

  if (!fs.existsSync(storyboardAbsPath)) {
    console.error(`Storyboard not found: ${storyboardAbsPath}`);
    process.exit(1);
  }

  const outDir = path.join(projectRoot, 'out');
  fs.mkdirSync(outDir, { recursive: true });

  let propsPath = storyboardRelPath;
  let tempDraftPath: string | null = null;
  let outRelPath = path.join('out', `${slug}.mp4`);
  const extraRenderArgs: string[] = [];

  if (isDraft) {
    const sb = JSON.parse(
      fs.readFileSync(storyboardAbsPath, 'utf-8')
    ) as Storyboard;

    const srcW = sb.width || 1080;
    const srcH = sb.height || 1920;
    const maxDim = Math.max(srcW, srcH);
    const scale = maxDim > 1280 ? 1280 / maxDim : 1;
    const srcFps = sb.fps || 60;
    const draftFps = 30;
    const fpsRatio = draftFps / srcFps;

    const draftStoryboard: Storyboard = {
      ...sb,
      fps: draftFps,
      transitionFrames: Math.max(1, Math.round((sb.transitionFrames || 20) * fpsRatio)),
      scenes: sb.scenes.map((scene) => ({
        ...scene,
        durationInFrames: Math.max(1, Math.round(scene.durationInFrames * fpsRatio)),
      })),
    };

    if (scale < 1) {
      const exactScale =
        Number.isInteger(srcW * scale) &&
        Number.isInteger(srcH * scale) &&
        (srcW * scale) % 2 === 0 &&
        (srcH * scale) % 2 === 0
          ? scale
          : 0.5;
      extraRenderArgs.push(`--scale=${exactScale}`);
    }

    tempDraftPath = path.join(os.tmpdir(), `draft-${slug}-${Date.now()}.json`);
    fs.writeFileSync(tempDraftPath, JSON.stringify(draftStoryboard, null, 2), 'utf-8');
    propsPath = tempDraftPath;
    outRelPath = path.join('out', `${slug}-draft.mp4`);
    console.log(
      `[DRAFT] ${toEven(srcW * scale)}x${toEven(srcH * scale)} (scale ${scale.toFixed(3)}) @ ${draftFps}fps -> ${outRelPath}`
    );
  } else {
    console.log(`Rendering StudioVideo for "${slug}" -> ${outRelPath}...`);
  }

  try {
    const result = spawnSync(
      'npx',
      [
        'remotion',
        'render',
        'src/index.ts',
        'StudioVideo',
        outRelPath,
        `--props=${propsPath}`,
        ...extraRenderArgs,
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

    console.log(`Render complete: ${path.join(projectRoot, outRelPath)}`);
    if (isDraft) {
      console.log(
        `Draft ready (720p @ 30fps). Run "pnpm render:final ${slug}" when approved for 1080p 60fps.`
      );
    }
  } finally {
    if (tempDraftPath && fs.existsSync(tempDraftPath)) {
      fs.unlinkSync(tempDraftPath);
    }
  }
}

main();
