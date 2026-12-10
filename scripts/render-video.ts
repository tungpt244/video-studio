import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import type { Storyboard } from '../src/core/types';
import { runRemotion } from './lib/exec';
import { getStoryboardPath, normalizeSlug } from './lib/project';

function computeDraftScale(srcW: number, srcH: number): {
  scale: number;
  outW: number;
  outH: number;
} {
  const maxDim = Math.max(srcW, srcH);
  if (maxDim <= 960) {
    return { scale: 1, outW: srcW, outH: srcH };
  }

  // Prefer exact 2/3 scale (1920->1280, 1080->720, 1350->900) when both dims stay exact even integers.
  const preferredCandidates = [2 / 3, 0.5];
  for (const candidate of preferredCandidates) {
    const w = srcW * candidate;
    const h = srcH * candidate;
    if (
      Math.max(w, h) <= 1280 &&
      Math.abs(w - Math.round(w)) < 1e-6 &&
      Math.abs(h - Math.round(h)) < 1e-6 &&
      Math.round(w) % 2 === 0 &&
      Math.round(h) % 2 === 0
    ) {
      return { scale: candidate, outW: Math.round(w), outH: Math.round(h) };
    }
  }

  // General fallback: find the closest scale <= 1280/maxDim that yields even dimensions in Remotion.
  const targetMax = Math.min(1280, Math.round(maxDim * 0.67));
  const rawScale = targetMax / maxDim;
  const evenW = Math.max(2, Math.floor((srcW * rawScale) / 2) * 2);
  const derivedScale = evenW / srcW;
  const outH = Math.round(srcH * derivedScale);
  if (outH % 2 === 0) {
    return { scale: derivedScale, outW: evenW, outH };
  }
  return { scale: 1, outW: srcW, outH: srcH };
}

function hasFlag(args: string[], prefix: string): boolean {
  return args.some((a) => a === prefix || a.startsWith(`${prefix}=`));
}

function main(): void {
  const args = process.argv.slice(2);
  const isFinal = args.includes('--final');
  const isDraft = !isFinal;
  const rawSlug = args.find((a) => !a.startsWith('--'));
  const passthroughArgs = args.filter((a) => a.startsWith('--') && a !== '--final');

  if (!rawSlug) {
    console.error(
      'Usage: npm run render:video -- <project-slug> [--final] [--concurrency=N] [--crf=N] [--gl=angle]'
    );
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
    const srcFps = sb.fps || 60;
    const draftFps = Math.min(srcFps, 30);
    const fpsRatio = draftFps / srcFps;
    const srcTransition = sb.transitionFrames ?? 20;
    const draftTransition =
      srcTransition === 0 ? 0 : Math.max(1, Math.round(srcTransition * fpsRatio));

    const draftStoryboard: Storyboard = {
      ...sb,
      fps: draftFps,
      transitionFrames: draftTransition,
      scenes: sb.scenes.map((scene) => ({
        ...scene,
        durationInFrames: Math.max(1, Math.round(scene.durationInFrames * fpsRatio)),
      })),
    };

    const scaled = computeDraftScale(srcW, srcH);
    if (!hasFlag(passthroughArgs, '--scale') && scaled.scale < 1) {
      extraRenderArgs.push(`--scale=${scaled.scale}`);
    }
    if (!hasFlag(passthroughArgs, '--crf')) {
      extraRenderArgs.push('--crf=26');
    }
    if (!hasFlag(passthroughArgs, '--jpeg-quality')) {
      extraRenderArgs.push('--jpeg-quality=80');
    }

    tempDraftPath = path.join(os.tmpdir(), `draft-${slug}-${Date.now()}.json`);
    fs.writeFileSync(tempDraftPath, JSON.stringify(draftStoryboard, null, 2), 'utf-8');
    propsPath = tempDraftPath;
    outRelPath = path.join('out', `${slug}-draft.mp4`);

    console.log(
      `[DRAFT] ${scaled.outW}x${scaled.outH} (scale ${scaled.scale.toFixed(3)}) @ ${draftFps}fps -> ${outRelPath}`
    );
  } else {
    console.log(`[FINAL] Rendering StudioVideo for "${slug}" -> ${outRelPath}...`);
  }

  try {
    const result = runRemotion(
      [
        'render',
        'src/index.ts',
        'StudioVideo',
        outRelPath,
        `--props=${propsPath}`,
        ...extraRenderArgs,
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

    console.log(`Render complete: ${path.join(projectRoot, outRelPath)}`);
    if (isDraft) {
      console.log(
        `Draft ready. Run "npm run render:final -- ${slug}" when approved for full quality.`
      );
    }
  } finally {
    if (tempDraftPath && fs.existsSync(tempDraftPath)) {
      fs.unlinkSync(tempDraftPath);
    }
  }
}

main();
