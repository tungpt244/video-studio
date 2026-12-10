import {
  spawnSync,
  type SpawnSyncOptionsWithStringEncoding,
  type SpawnSyncReturns,
} from 'node:child_process';
import * as fs from 'node:fs';
import { createRequire } from 'node:module';
import * as os from 'node:os';
import * as path from 'node:path';

const require = createRequire(import.meta.url);

export const UTF8_PYTHON_ENV: NodeJS.ProcessEnv = {
  PYTHONUTF8: '1',
  PYTHONIOENCODING: 'utf-8',
};

interface PackageJsonBin {
  bin?: string | Record<string, string>;
}

export function resolvePackageBin(pkgName: string, binName?: string): string {
  const pkgJsonPath = require.resolve(`${pkgName}/package.json`);
  const pkgDir = path.dirname(pkgJsonPath);
  const pkg = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf-8')) as PackageJsonBin;

  let relBin: string | undefined;
  if (typeof pkg.bin === 'string') {
    relBin = pkg.bin;
  } else if (pkg.bin && typeof pkg.bin === 'object') {
    relBin = binName ? pkg.bin[binName] : Object.values(pkg.bin)[0];
  }

  if (!relBin) {
    throw new Error(`Could not resolve bin "${binName ?? pkgName}" from ${pkgJsonPath}`);
  }

  return path.resolve(pkgDir, relBin);
}

export function runNodeScript(
  scriptPath: string,
  args: string[],
  options: Omit<SpawnSyncOptionsWithStringEncoding, 'encoding' | 'shell'> = {}
): SpawnSyncReturns<string> {
  return spawnSync(process.execPath, [scriptPath, ...args], {
    ...options,
    encoding: 'utf-8',
    shell: false,
  });
}

export function runRemotion(
  args: string[],
  options: Omit<SpawnSyncOptionsWithStringEncoding, 'encoding' | 'shell'> = {}
): SpawnSyncReturns<string> {
  const remotionBin = resolvePackageBin('@remotion/cli', 'remotion');
  return runNodeScript(remotionBin, args, options);
}

export function runTsx(
  scriptPath: string,
  args: string[] = [],
  options: Omit<SpawnSyncOptionsWithStringEncoding, 'encoding' | 'shell'> = {}
): SpawnSyncReturns<string> {
  const tsxBin = resolvePackageBin('tsx', 'tsx');
  return runNodeScript(tsxBin, [scriptPath, ...args], options);
}

export function runBinary(
  bin: string,
  args: string[],
  options: Omit<SpawnSyncOptionsWithStringEncoding, 'encoding' | 'shell'> = {}
): SpawnSyncReturns<string> {
  return spawnSync(bin, args, {
    ...options,
    encoding: 'utf-8',
    shell: false,
  });
}

export interface DetectedUv {
  bin: string;
  version: string;
}

export function detectUvBinary(): DetectedUv | null {
  const isWin = process.platform === 'win32';
  const home = os.homedir();
  const candidates: string[] = ['uv'];

  if (isWin) {
    const localAppData = process.env.LOCALAPPDATA;
    if (localAppData) {
      candidates.push(path.join(localAppData, 'Programs', 'uv', 'uv.exe'));
    }
    candidates.push(
      path.join(home, '.local', 'bin', 'uv.exe'),
      path.join(home, '.cargo', 'bin', 'uv.exe'),
      'uv.exe'
    );
  } else {
    candidates.push(
      path.join(home, '.local', 'bin', 'uv'),
      path.join(home, '.cargo', 'bin', 'uv'),
      '/opt/homebrew/bin/uv',
      '/usr/local/bin/uv'
    );
  }

  const seen = new Set<string>();
  for (const candidate of candidates) {
    if (!candidate || seen.has(candidate)) {
      continue;
    }
    seen.add(candidate);

    if (path.isAbsolute(candidate) && !fs.existsSync(candidate)) {
      continue;
    }

    const res = runBinary(candidate, ['--version']);
    if (!res.error && res.status === 0) {
      const version = (res.stdout || res.stderr || '').trim().split(/\r?\n/)[0] || 'uv';
      return { bin: candidate, version };
    }
  }

  return null;
}

export interface DetectedPythonEdgeTts {
  bin: string;
  prefixArgs: string[];
  pythonVersion: string;
  edgeTtsVersion: string;
}

function compareSemver(actual: string, minimum: [number, number, number]): boolean {
  const parts = actual
    .split('.')
    .map((part) => Number.parseInt(part.replace(/[^0-9].*$/, ''), 10));
  const [aMaj = 0, aMin = 0, aPatch = 0] = parts;
  const [mMaj, mMin, mPatch] = minimum;
  if (aMaj !== mMaj) return aMaj > mMaj;
  if (aMin !== mMin) return aMin > mMin;
  return aPatch >= mPatch;
}

export function detectPythonEdgeTts(): DetectedPythonEdgeTts | null {
  const candidates: Array<{ bin: string; prefixArgs: string[] }> =
    process.platform === 'win32'
      ? [
          { bin: 'py', prefixArgs: ['-3'] },
          { bin: 'python', prefixArgs: [] },
          { bin: 'python3', prefixArgs: [] },
        ]
      : [
          { bin: 'python3', prefixArgs: [] },
          { bin: 'python', prefixArgs: [] },
        ];

  const probe =
    'import sys, edge_tts; print(f"{sys.version_info[0]}.{sys.version_info[1]}.{sys.version_info[2]}|{edge_tts.__version__}")';

  for (const candidate of candidates) {
    const res = runBinary(candidate.bin, [...candidate.prefixArgs, '-c', probe], {
      env: { ...process.env, ...UTF8_PYTHON_ENV },
    });
    if (res.error || res.status !== 0) {
      continue;
    }

    const line = (res.stdout || '').trim().split(/\r?\n/)[0] || '';
    const [pythonVersion, edgeTtsVersion] = line.split('|');
    if (!pythonVersion || !edgeTtsVersion) {
      continue;
    }
    if (
      compareSemver(pythonVersion, [3, 10, 0]) &&
      compareSemver(edgeTtsVersion, [7, 3, 0])
    ) {
      return {
        bin: candidate.bin,
        prefixArgs: candidate.prefixArgs,
        pythonVersion,
        edgeTtsVersion,
      };
    }
  }

  return null;
}

export function detectNpmVersion(): { ok: boolean; version: string } {
  const npmExec = process.env.npm_execpath;
  if (npmExec && fs.existsSync(npmExec) && /\.(c|m)?js$/i.test(npmExec)) {
    const res = runNodeScript(npmExec, ['--version']);
    if (!res.error && res.status === 0) {
      return { ok: true, version: (res.stdout || '').trim() };
    }
  }

  const bundledNpmCli = path.join(
    path.dirname(process.execPath),
    process.platform === 'win32' ? 'node_modules' : path.join('..', 'lib', 'node_modules'),
    'npm',
    'bin',
    'npm-cli.js'
  );
  if (fs.existsSync(bundledNpmCli)) {
    const res = runNodeScript(bundledNpmCli, ['--version']);
    if (!res.error && res.status === 0) {
      return { ok: true, version: (res.stdout || '').trim() };
    }
  }

  if (process.platform !== 'win32') {
    const res = runBinary('npm', ['--version']);
    if (!res.error && res.status === 0) {
      return { ok: true, version: (res.stdout || '').trim() };
    }
  }

  const ua = process.env.npm_config_user_agent ?? '';
  const uaMatch = ua.match(/npm\/([0-9]+\.[0-9]+\.[0-9]+)/);
  if (uaMatch?.[1]) {
    return { ok: true, version: uaMatch[1] };
  }

  return { ok: false, version: 'not detected' };
}
