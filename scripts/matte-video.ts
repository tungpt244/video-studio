import { spawnSync } from 'node:child_process';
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

function getArgValue(args: string[], prefix: string, fallback: string): string {
  const match = args.find((a) => a.startsWith(prefix));
  return match ? match.slice(prefix.length) : fallback;
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const positional = args.filter((a) => !a.startsWith('--'));
  const inputPath = positional[0];
  const outputPath = positional[1];

  if (!inputPath || !outputPath) {
    console.error(
      'Usage: pnpm matte:video <input-mp4> <output-webm> [--start=0] [--duration=5] [--fps=24] [--scale=360:640]'
    );
    process.exit(1);
  }

  const start = getArgValue(args, '--start=', '0');
  const duration = getArgValue(args, '--duration=', '5');
  const fps = getArgValue(args, '--fps=', '24');
  const scale = getArgValue(args, '--scale=', '360:640');

  registerMediabunnyServer();
  const support = await canUseVideoMatting({ model: 'modnet' });
  if (!support.supported) {
    console.error('Video matting not supported:', support.detailedReason);
    process.exit(1);
  }

  const tempTrimPath = path.join(os.tmpdir(), `matte-src-${Date.now()}.mp4`);
  const ffmpegRes = spawnSync(
    'npx',
    [
      'remotion',
      'ffmpeg',
      '-y',
      '-ss',
      start,
      '-t',
      duration,
      '-i',
      path.resolve(inputPath),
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
    { stdio: 'inherit', shell: process.platform === 'win32' }
  );

  if (ffmpegRes.status !== 0) {
    process.exit(ffmpegRes.status ?? 1);
  }

  try {
    console.log('Ensuring modnet model...');
    await downloadVideoMattingModel({ model: 'modnet' });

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

    const blob = await foreground.getBlob();
    const buffer = Buffer.from(await blob.arrayBuffer());
    const absOut = path.resolve(outputPath);
    await fs.mkdir(path.dirname(absOut), { recursive: true });
    await fs.writeFile(absOut, buffer);

    base.dispose();
    foreground.dispose();
    await disposeVideoMattingModel({ model: 'modnet' });

    console.log(`Saved matted WebM -> ${absOut} (${(buffer.length / 1024).toFixed(1)} KB)`);
  } finally {
    await fs.rm(tempTrimPath, { force: true });
  }
}

main().catch((err: unknown) => {
  console.error('Matte video failed:', err);
  process.exit(1);
});
