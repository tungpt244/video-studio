import * as fs from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
import { registerMediabunnyServer } from '@mediabunny/server';
import {
  canUseVideoMatting,
  disposeVideoMattingModel,
  downloadVideoMattingModel,
  separateVideoLayers,
} from '@remotion/video-matting';
import { runRemotion } from './lib/exec';

function getArgValue(args: string[], prefix: string, fallback: string): string {
  const match = args.find((a) => a.startsWith(prefix));
  return match ? match.slice(prefix.length).trim() : fallback;
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const positional = args.filter((a) => !a.startsWith('--'));
  const inputPath = positional[0];
  const outputPath = positional[1];

  if (!inputPath || !outputPath) {
    console.error(
      'Usage: npm run matte:video -- <input-mp4> <output-webm> [--start=0] [--duration=5] [--fps=24] [--scale=-2:640]'
    );
    process.exit(1);
  }

  const absInput = path.resolve(inputPath);
  try {
    await fs.access(absInput);
  } catch {
    console.error(`Input video not found: ${absInput}`);
    process.exit(1);
  }

  const start = getArgValue(args, '--start=', '0');
  const duration = getArgValue(args, '--duration=', '5');
  const fps = getArgValue(args, '--fps=', '24');
  // Preserve original aspect ratio by default (-2 keeps width even for yuv420p)
  const scale = getArgValue(args, '--scale=', '-2:640');

  registerMediabunnyServer();
  const support = await canUseVideoMatting({ model: 'modnet' });
  if (!support.supported) {
    console.error('Video matting not supported:', support.detailedReason);
    process.exit(1);
  }

  const tempTrimPath = path.join(os.tmpdir(), `matte-src-${Date.now()}.mp4`);
  let modelLoaded = false;

  try {
    const ffmpegRes = runRemotion(
      [
        'ffmpeg',
        '-y',
        '-ss',
        start,
        '-t',
        duration,
        '-i',
        absInput,
        '-vf',
        `scale=${scale}`,
        '-c:v',
        'libx264',
        '-pix_fmt',
        'yuv420p',
        '-r',
        fps,
        '-c:a',
        'aac',
        tempTrimPath,
      ],
      { stdio: 'inherit' }
    );

    if (ffmpegRes.error) {
      throw ffmpegRes.error;
    }
    if (ffmpegRes.status !== 0) {
      process.exit(ffmpegRes.status ?? 1);
    }

    console.log('Ensuring modnet model...');
    await downloadVideoMattingModel({ model: 'modnet' });
    modelLoaded = true;

    console.log('Separating foreground person...');
    let lastPct = -1;
    const { base, foreground } = await separateVideoLayers({
      src: tempTrimPath,
      model: 'modnet',
      audio: 'foreground',
      onProgress: (p: unknown) => {
        const val =
          typeof p === 'number'
            ? p
            : typeof p === 'object' && p !== null && 'progress' in p
              ? Number((p as { progress: number }).progress)
              : 0;
        const pct = Math.floor(val * 100);
        if (pct >= lastPct + 10) {
          lastPct = pct;
          console.log(`  Matting progress: ${pct}%`);
        }
      },
    });

    try {
      const blob = await foreground.getBlob();
      const buffer = Buffer.from(await blob.arrayBuffer());
      const absOut = path.resolve(outputPath);
      await fs.mkdir(path.dirname(absOut), { recursive: true });
      await fs.writeFile(absOut, buffer);
      console.log(
        `Saved matted WebM -> ${absOut} (${(buffer.length / 1024).toFixed(1)} KB)`
      );
    } finally {
      base.dispose();
      foreground.dispose();
    }
  } finally {
    if (modelLoaded) {
      await disposeVideoMattingModel({ model: 'modnet' }).catch(() => undefined);
    }
    await fs.rm(tempTrimPath, { force: true });
  }
}

main().catch((err: unknown) => {
  console.error('Matte video failed:', err);
  process.exit(1);
});
