import { spawnSync } from 'node:child_process';
import * as fs from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
import { parseFile } from 'music-metadata';
import type { Storyboard, WordTiming } from '../src/types/storyboard';

const BUFFER_SECONDS = 0.25;

interface PythonEdgeSceneResult {
  id: string;
  audioPath: string;
  words: WordTiming[];
}

function buildWeightedWordTimings(text: string, durationMs: number): WordTiming[] {
  const rawWords = text
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0);

  if (rawWords.length === 0) {
    return [];
  }

  const weights = rawWords.map((word) => {
    const baseLen = Math.max(word.replace(/[.,!?;:()"]/g, '').length, 2);
    let pauseBonus = 0;
    if (/[.!?]$/.test(word)) {
      pauseBonus = 3.0;
    } else if (/[,;:]$/.test(word)) {
      pauseBonus = 1.4;
    }
    return baseLen + pauseBonus;
  });

  const totalWeight = weights.reduce((acc, w) => acc + w, 0);
  const leadInMs = 40;
  const usableDuration = Math.max(durationMs - leadInMs - 50, 200);
  let cursorMs = leadInMs;

  return rawWords.map((word, index) => {
    const share = (weights[index] / totalWeight) * usableDuration;
    const startMs = Math.round(cursorMs);
    const endMs = Math.round(cursorMs + share);
    cursorMs += share;
    return { word, startMs, endMs };
  });
}

function resolveEdgeTtsRunner(
  workerScript: string,
  storyboardPath: string,
  publicDir: string,
  onlySceneId?: string
): { bin: string; args: string[]; label: string } {
  const trailingArgs = [workerScript, storyboardPath, publicDir];
  if (onlySceneId) {
    trailingArgs.push(onlySceneId);
  }

  const uvCandidates = [
    'uv',
    path.join(os.homedir(), '.local', 'bin', 'uv'),
    path.join(os.homedir(), '.cargo', 'bin', 'uv'),
  ];
  for (const candidate of uvCandidates) {
    const check = spawnSync(candidate, ['--version'], {
      encoding: 'utf-8',
      shell: process.platform === 'win32',
    });
    if (!check.error && check.status === 0) {
      return {
        bin: candidate,
        args: ['run', '--with', 'edge-tts>=7.3.0', ...trailingArgs],
        label: `uv (${candidate})`,
      };
    }
  }

  const pythonCandidates = process.platform === 'win32' ? ['python', 'py'] : ['python3', 'python'];
  for (const py of pythonCandidates) {
    const check = spawnSync(py, ['-c', 'import edge_tts'], {
      encoding: 'utf-8',
      shell: process.platform === 'win32',
    });
    if (!check.error && check.status === 0) {
      return {
        bin: py,
        args: trailingArgs,
        label: `${py} (edge_tts)`,
      };
    }
  }

  throw new Error(
    [
      'Neither `uv` nor Python with `edge-tts` was found in PATH.',
      'Install uv (recommended): https://docs.astral.sh/uv/getting-started/installation/',
      '  macOS/Linux: curl -LsSf https://astral.sh/uv/install.sh | sh',
      '  Windows:     powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"',
      'Or install directly with pip: pip install "edge-tts>=7.3.0"',
    ].join('\n')
  );
}

function runEdgeTtsWorker(
  projectRoot: string,
  storyboardPath: string,
  publicDir: string,
  onlySceneId?: string
): Map<string, PythonEdgeSceneResult> {
  const workerScript = path.join(projectRoot, 'scripts', 'edge_tts_worker.py');
  const runner = resolveEdgeTtsRunner(
    workerScript,
    storyboardPath,
    publicDir,
    onlySceneId
  );

  const result = spawnSync(runner.bin, runner.args, {
    cwd: projectRoot,
    encoding: 'utf-8',
    maxBuffer: 10 * 1024 * 1024,
    shell: process.platform === 'win32',
  });

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    throw new Error(
      `edge_tts_worker.py failed via ${runner.label} (exit ${result.status}):\n${result.stderr || result.stdout}`
    );
  }

  const parsed = JSON.parse(result.stdout.trim()) as PythonEdgeSceneResult[];
  return new Map(parsed.map((item) => [item.id, item]));
}

async function synthesizeWithOpenAI(text: string, apiKey: string): Promise<Buffer> {
  const response = await fetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'tts-1',
      voice: 'nova',
      input: text,
      response_format: 'mp3',
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`OpenAI TTS failed (${response.status}): ${errText}`);
  }

  const arrayBuf = await response.arrayBuffer();
  if (arrayBuf.byteLength === 0) {
    throw new Error('OpenAI TTS returned empty audio buffer.');
  }

  return Buffer.from(arrayBuf);
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const slug = args.find((a) => !a.startsWith('--'));
  const sceneArg = args.find((a) => a.startsWith('--scene='));
  const onlySceneId = sceneArg ? sceneArg.slice('--scene='.length) : undefined;
  if (!slug) {
    console.error('Usage: pnpm gen:tts <project-slug> [--scene=<scene-id>]');
    process.exit(1);
  }

  const projectRoot = process.cwd();
  const publicDir = path.join(projectRoot, 'public');
  const storyboardPath = path.join(publicDir, 'projects', slug, 'storyboard.json');

  const raw = await fs.readFile(storyboardPath, 'utf-8');
  const storyboard = JSON.parse(raw) as Storyboard;

  const voice = storyboard.voice || 'vi-VN-NamMinhNeural';
  const rate = storyboard.rate || '+14%';
  const fps = storyboard.fps || 60;
  const openAiKey = process.env.OPENAI_API_KEY?.trim();
  const isCustomAudio = storyboard.audioProvider === 'custom';

  const providerName = isCustomAudio
    ? 'custom (local audio files)'
    : openAiKey
      ? 'openai (tts-1)'
      : `edge-tts>=7.3.0 via uv (${voice}, rate=${rate})`;

  console.log(`Generating TTS for project "${slug}" using provider=${providerName}...`);

  const edgeResults =
    isCustomAudio || openAiKey
      ? null
      : runEdgeTtsWorker(projectRoot, storyboardPath, publicDir, onlySceneId);

  for (const scene of storyboard.scenes) {
    if (onlySceneId && scene.id !== onlySceneId) {
      continue;
    }
    let relativeAudioPath = scene.audioPath || `projects/${slug}/audio/${scene.id}.mp3`;
    let absoluteAudioPath = path.join(publicDir, relativeAudioPath);

    console.log(`  -> [${scene.id}] "${scene.narration}"`);

    let realWordTimings: WordTiming[] = [];
    if (isCustomAudio) {
      const wavFallback = path.join(publicDir, `projects/${slug}/audio/${scene.id}.wav`);
      try {
        await fs.access(absoluteAudioPath);
      } catch {
        await fs.access(wavFallback);
        relativeAudioPath = `projects/${slug}/audio/${scene.id}.wav`;
        absoluteAudioPath = wavFallback;
      }
    } else if (openAiKey) {
      const audioBuffer = await synthesizeWithOpenAI(scene.narration, openAiKey);
      await fs.mkdir(path.dirname(absoluteAudioPath), { recursive: true });
      await fs.writeFile(absoluteAudioPath, audioBuffer);
    } else {
      const edgeScene = edgeResults?.get(scene.id);
      if (!edgeScene) {
        throw new Error(`Missing Edge TTS output for scene "${scene.id}".`);
      }
      realWordTimings = edgeScene.words;
    }

    const metadata = await parseFile(absoluteAudioPath);
    const durationSec = metadata.format.duration;
    if (typeof durationSec !== 'number' || !Number.isFinite(durationSec) || durationSec <= 0) {
      throw new Error(`Unable to determine valid MP3 duration for ${absoluteAudioPath}`);
    }

    const durationMs = Math.round(durationSec * 1000);
    const usedRealBoundaries = realWordTimings.length > 0;
    const words = usedRealBoundaries
      ? realWordTimings
      : buildWeightedWordTimings(scene.narration, durationMs);

    const transitionCompensation = storyboard.transitionFrames / fps;
    const totalSceneSeconds = durationSec + BUFFER_SECONDS + transitionCompensation * 0.5;
    scene.audioPath = relativeAudioPath;
    scene.durationInFrames = Math.ceil(totalSceneSeconds * fps);
    scene.words = words;

    console.log(
      `     Saved ${relativeAudioPath} (${durationSec.toFixed(2)}s -> ${scene.durationInFrames} frames @ ${fps}fps, ${words.length} words, boundaries=${usedRealBoundaries ? 'word-level' : 'weighted-fallback'})`
    );
  }

  await fs.writeFile(storyboardPath, `${JSON.stringify(storyboard, null, 2)}\n`, 'utf-8');
  console.log(`Updated ${storyboardPath} successfully.`);
}

main().catch((err: unknown) => {
  console.error('TTS generation failed:', err);
  process.exit(1);
});
