import * as fs from 'node:fs';
import * as path from 'node:path';
import { REQUIRED_SHARED_ASSETS } from '../src/core/constants';
import {
  detectNpmVersion,
  detectPythonEdgeTts,
  detectUvBinary,
  runRemotion,
  runTsx,
} from './lib/exec';

interface CheckResult {
  name: string;
  ok: boolean;
  required: boolean;
  detail: string;
}

function main(): void {
  const projectRoot = process.cwd();
  const results: CheckResult[] = [];

  // 1. Node.js >= 20
  const nodeMajor = Number(process.versions.node.split('.')[0]);
  results.push({
    name: 'Node.js (>= 20)',
    ok: nodeMajor >= 20,
    required: true,
    detail: `v${process.versions.node}`,
  });

  // 2. npm >= 10
  const npmInfo = detectNpmVersion();
  const npmMajor = Number.parseInt(npmInfo.version.split('.')[0] ?? '0', 10);
  results.push({
    name: 'npm (>= 10)',
    ok: npmInfo.ok && npmMajor >= 10,
    required: false,
    detail: npmInfo.ok ? `v${npmInfo.version}` : 'Not detected (ensure npm >= 10 is installed)',
  });

  // 3. Remotion CLI & exact version alignment
  const remotionRes = runRemotion(['versions'], { cwd: projectRoot });
  const remotionOut = remotionRes.stdout || remotionRes.stderr || '';
  const verMatch = remotionOut.match(/On version:\s*([^\r\n]+)/);
  const remotionOk = !remotionRes.error && remotionRes.status === 0;
  results.push({
    name: 'Remotion CLI & Versions',
    ok: remotionOk,
    required: true,
    detail: remotionOk
      ? verMatch
        ? `remotion ${verMatch[1].trim()}`
        : 'Aligned'
      : 'Missing or mismatched versions (run `npm install`)',
  });

  // 4. Remotion bundled FFmpeg
  const ffmpegRes = runRemotion(['ffmpeg', '-version'], { cwd: projectRoot });
  const ffmpegLine =
    (ffmpegRes.stdout || ffmpegRes.stderr || '').trim().split(/\r?\n/)[0] || '';
  const ffmpegOk = !ffmpegRes.error && ffmpegRes.status === 0;
  results.push({
    name: 'Remotion FFmpeg',
    ok: ffmpegOk,
    required: true,
    detail: ffmpegOk ? ffmpegLine : 'Unavailable (run `npm install` or verify Remotion binary cache)',
  });

  // 5. Edge TTS runtime (uv or Python >= 3.10 + edge-tts >= 7.3.0)
  const uv = detectUvBinary();
  const py = uv ? null : detectPythonEdgeTts();
  const ttsOk = Boolean(uv || py);
  const ttsDetail = uv
    ? `${uv.version} (${uv.bin})`
    : py
      ? `${py.bin} (Python ${py.pythonVersion}, edge-tts ${py.edgeTtsVersion})`
      : 'Not found — install uv (https://docs.astral.sh/uv/) or Python >= 3.10 + `pip install "edge-tts>=7.3.0"` (optional for custom audio / OpenAI)';

  results.push({
    name: 'Edge TTS Runtime',
    ok: ttsOk,
    required: false,
    detail: ttsDetail,
  });

  // 6. Shared BGM & SFX assets (auto-generate missing files without overwriting custom ones)
  const missingAssets = REQUIRED_SHARED_ASSETS.filter(
    (rel) => !fs.existsSync(path.join(projectRoot, rel))
  );

  if (missingAssets.length > 0) {
    console.log(
      `Missing ${missingAssets.length} shared audio asset(s). Generating missing files via gen:sfx...`
    );
    const genRes = runTsx(
      path.join(projectRoot, 'scripts', 'generate-sfx.ts'),
      ['--skip-existing'],
      { cwd: projectRoot, stdio: 'inherit' }
    );
    const genOk = !genRes.error && genRes.status === 0;
    results.push({
      name: 'Shared BGM/SFX Assets',
      ok: genOk,
      required: true,
      detail: genOk
        ? `Generated ${missingAssets.length} missing file(s) (${REQUIRED_SHARED_ASSETS.length}/${REQUIRED_SHARED_ASSETS.length} ready)`
        : 'Failed to generate missing audio assets',
    });
  } else {
    results.push({
      name: 'Shared BGM/SFX Assets',
      ok: true,
      required: true,
      detail: `${REQUIRED_SHARED_ASSETS.length}/${REQUIRED_SHARED_ASSETS.length} files ready`,
    });
  }

  console.log('\n=== Video Studio Environment Check ===');
  for (const item of results) {
    const icon = item.ok ? '[OK]  ' : item.required ? '[FAIL]' : '[WARN]';
    console.log(`${icon} ${item.name}: ${item.detail}`);
  }
  console.log('');

  if (results.some((r) => r.required && !r.ok)) {
    process.exit(1);
  }
}

main();
