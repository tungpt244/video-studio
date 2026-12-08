import { spawnSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';

interface CheckResult {
  name: string;
  ok: boolean;
  detail: string;
}

function checkCmd(bin: string, args: string[]): { ok: boolean; output: string } {
  const res = spawnSync(bin, args, {
    encoding: 'utf-8',
    shell: process.platform === 'win32',
  });
  const text = (res.stdout || res.stderr || '').trim().split('\n')[0] || '';
  return { ok: !res.error && res.status === 0, output: text };
}

function main(): void {
  const results: CheckResult[] = [];

  // 1. Node.js >= 20
  const nodeMajor = Number(process.versions.node.split('.')[0]);
  results.push({
    name: 'Node.js (>= 20)',
    ok: nodeMajor >= 20,
    detail: `v${process.versions.node}`,
  });

  // 2. Remotion CLI & package alignment
  const remotionRes = spawnSync('npx', ['remotion', 'versions'], {
    encoding: 'utf-8',
    shell: process.platform === 'win32',
  });
  const remotionOut = remotionRes.stdout || remotionRes.stderr || '';
  const verMatch = remotionOut.match(/On version:\s*([^\r\n]+)/);
  const remotionOk = !remotionRes.error && remotionRes.status === 0;
  results.push({
    name: 'Remotion CLI',
    ok: remotionOk,
    detail: remotionOk
      ? verMatch
        ? `remotion ${verMatch[1].trim()}`
        : 'Installed'
      : 'Missing or mismatched versions (run pnpm install)',
  });

  // 3. Edge TTS runtime (uv or python edge_tts)
  const uvCandidates = [
    'uv',
    path.join(os.homedir(), '.local', 'bin', 'uv'),
    path.join(os.homedir(), '.cargo', 'bin', 'uv'),
  ];
  let ttsDetail = '';
  let ttsOk = false;

  for (const candidate of uvCandidates) {
    const res = checkCmd(candidate, ['--version']);
    if (res.ok) {
      ttsOk = true;
      ttsDetail = `${res.output} (${candidate})`;
      break;
    }
  }

  if (!ttsOk) {
    const pyBins = process.platform === 'win32' ? ['python', 'py'] : ['python3', 'python'];
    for (const py of pyBins) {
      const res = checkCmd(py, ['-c', 'import edge_tts; print(edge_tts.__version__)']);
      if (res.ok) {
        ttsOk = true;
        ttsDetail = `${py} edge-tts ${res.output}`;
        break;
      }
    }
  }

  results.push({
    name: 'Edge TTS Runtime (uv / python edge-tts)',
    ok: ttsOk,
    detail: ttsOk
      ? ttsDetail
      : 'Not found — install uv (https://docs.astral.sh/uv/) or `pip install edge-tts` (optional if using custom audio or OPENAI_API_KEY)',
  });

  // 4. Shared BGM & SFX assets (auto-generate if missing)
  const projectRoot = process.cwd();
  const requiredAssets = [
    'public/assets/bgm/bgm-tech.wav',
    'public/assets/bgm/bgm-cosmos.wav',
    'public/assets/sfx/whoosh.wav',
    'public/assets/sfx/pop.wav',
    'public/assets/sfx/click.wav',
    'public/assets/sfx/chime.wav',
  ];
  const missingAssets = requiredAssets.filter(
    (rel) => !fs.existsSync(path.join(projectRoot, rel))
  );

  if (missingAssets.length > 0) {
    console.log(`Missing ${missingAssets.length} shared audio asset(s). Generating via gen:sfx...`);
    const genRes = spawnSync('npx', ['tsx', 'scripts/generate-sfx.ts'], {
      cwd: projectRoot,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    });
    results.push({
      name: 'Shared BGM/SFX Assets',
      ok: genRes.status === 0,
      detail: genRes.status === 0 ? 'Generated successfully' : 'Failed to generate assets',
    });
  } else {
    results.push({
      name: 'Shared BGM/SFX Assets',
      ok: true,
      detail: `${requiredAssets.length}/${requiredAssets.length} files ready`,
    });
  }

  console.log('\n=== Video Studio Environment Check ===');
  for (const item of results) {
    const icon = item.ok ? '[OK]  ' : '[WARN]';
    console.log(`${icon} ${item.name}: ${item.detail}`);
  }
  console.log('');

  const hardFailure = results
    .filter((r) => r.name.startsWith('Node.js') || r.name.startsWith('Remotion'))
    .some((r) => !r.ok);

  if (hardFailure) {
    process.exit(1);
  }
}

main();
