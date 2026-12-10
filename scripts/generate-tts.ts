import * as crypto from 'node:crypto';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { parseFile } from 'music-metadata';
import type { Storyboard, WordTiming } from '../src/core/types';
import {
  UTF8_PYTHON_ENV,
  detectPythonEdgeTts,
  detectUvBinary,
  runBinary,
} from './lib/exec';
import { getStoryboardPath, normalizeSlug } from './lib/project';

const BUFFER_SECONDS = 0.25;
const OPENAI_VOICES = new Set([
  'alloy',
  'ash',
  'coral',
  'echo',
  'fable',
  'onyx',
  'nova',
  'sage',
  'shimmer',
]);

interface PythonEdgeSceneResult {
  id: string;
  audioPath: string;
  words: WordTiming[];
  skipped?: boolean;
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
    const share = (weights[index]! / totalWeight) * usableDuration;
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
  slug: string,
  onlySceneId?: string
): { bin: string; args: string[]; label: string } {
  const trailingArgs = [
    workerScript,
    storyboardPath,
    publicDir,
    onlySceneId ?? '',
    slug,
  ];

  const uv = detectUvBinary();
  if (uv) {
    return {
      bin: uv.bin,
      args: ['run', '--with', 'edge-tts>=7.3.0', ...trailingArgs],
      label: `uv (${uv.bin})`,
    };
  }

  const py = detectPythonEdgeTts();
  if (py) {
    return {
      bin: py.bin,
      args: [...py.prefixArgs, ...trailingArgs],
      label: `${py.bin} (Python ${py.pythonVersion}, edge-tts ${py.edgeTtsVersion})`,
    };
  }

  throw new Error(
    [
      'Neither `uv` nor Python (>=3.10) with `edge-tts>=7.3.0` was found.',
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
  slug: string,
  onlySceneId?: string
): Map<string, PythonEdgeSceneResult> {
  const workerScript = path.join(projectRoot, 'scripts', 'edge_tts_worker.py');
  const runner = resolveEdgeTtsRunner(
    workerScript,
    storyboardPath,
    publicDir,
    slug,
    onlySceneId
  );

  const result = runBinary(runner.bin, runner.args, {
    cwd: projectRoot,
    env: { ...process.env, ...UTF8_PYTHON_ENV },
    maxBuffer: 10 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'inherit'],
  });

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    throw new Error(
      `edge_tts_worker.py failed via ${runner.label} (exit ${result.status}).`
    );
  }

  const rawStdout = (result.stdout || '').trim();
  const parsed = JSON.parse(rawStdout) as PythonEdgeSceneResult[];
  return new Map(parsed.map((item) => [item.id, item]));
}

async function synthesizeWithOpenAI(
  text: string,
  apiKey: string,
  voice: string
): Promise<Buffer> {
  const openAiVoice = OPENAI_VOICES.has(voice) ? voice : 'nova';
  const maxAttempts = 3;
  let lastErr: unknown;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30_000);
    try {
      const response = await fetch('https://api.openai.com/v1/audio/speech', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'tts-1',
          voice: openAiVoice,
          input: text,
          response_format: 'mp3',
        }),
        signal: controller.signal,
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
    } catch (err) {
      lastErr = err;
      if (attempt < maxAttempts - 1) {
        await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
      }
    } finally {
      clearTimeout(timeout);
    }
  }

  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const rawSlug = args.find((a) => !a.startsWith('--'));
  const sceneArg = args.find((a) => a.startsWith('--scene='));
  const onlySceneId = sceneArg ? sceneArg.slice('--scene='.length).trim() : undefined;

  if (!rawSlug) {
    console.error('Usage: npm run gen:tts -- <project-slug> [--scene=<scene-id>]');
    process.exit(1);
  }

  const slug = normalizeSlug(rawSlug);
  const projectRoot = process.cwd();
  const publicDir = path.join(projectRoot, 'public');
  const storyboardPath = getStoryboardPath(projectRoot, slug);

  let raw: string;
  try {
    raw = await fs.readFile(storyboardPath, 'utf-8');
  } catch {
    console.error(`Storyboard not found: ${storyboardPath}`);
    process.exit(1);
  }

  const storyboard = JSON.parse(raw) as Storyboard;

  if (onlySceneId && !storyboard.scenes.some((s) => s.id === onlySceneId)) {
    const validIds = storyboard.scenes.map((s) => s.id).join(', ');
    console.error(
      `Scene "${onlySceneId}" not found in "${slug}". Available scenes: ${validIds}`
    );
    process.exit(1);
  }

  const voice = storyboard.voice || 'vi-VN-NamMinhNeural';
  const rate = storyboard.rate || '+10%';
  const fps = storyboard.fps || 60;
  const transitionFrames = storyboard.transitionFrames ?? 20;
  const provider = storyboard.audioProvider ?? 'edge-tts';
  const openAiKey = process.env.OPENAI_API_KEY?.trim();

  if (provider === 'openai' && !openAiKey) {
    console.error(
      'storyboard.audioProvider is "openai" but OPENAI_API_KEY is not set in the environment.'
    );
    process.exit(1);
  }

  if (provider === 'edge-tts' && openAiKey) {
    console.log(
      'Note: OPENAI_API_KEY is set in env, but storyboard.audioProvider is "edge-tts". Using Edge TTS (set "audioProvider": "openai" to use OpenAI).'
    );
  }

  const providerLabel =
    provider === 'custom'
      ? 'custom (local audio files)'
      : provider === 'openai'
        ? `openai (tts-1, voice=${OPENAI_VOICES.has(voice) ? voice : 'nova'})`
        : `edge-tts (${voice}, rate=${rate})`;

  console.log(`Generating TTS for project "${slug}" using provider=${providerLabel}...`);

  const edgeResults =
    provider === 'edge-tts'
      ? runEdgeTtsWorker(projectRoot, storyboardPath, publicDir, slug, onlySceneId)
      : null;

  const openAiCachePath = path.join(
    publicDir,
    'projects',
    slug,
    'audio',
    '.tts-cache.json'
  );
  let openAiCache: Record<string, { key: string }> = {};
  if (provider === 'openai') {
    try {
      openAiCache = JSON.parse(
        await fs.readFile(openAiCachePath, 'utf-8')
      ) as Record<string, { key: string }>;
    } catch {
      openAiCache = {};
    }
  }

  for (const scene of storyboard.scenes) {
    if (onlySceneId && scene.id !== onlySceneId) {
      continue;
    }

    const narration = (scene.narration ?? '').trim();
    if (!narration && provider !== 'custom') {
      console.log(`  -> [${scene.id}] (empty narration — skipped TTS)`);
      scene.words = [];
      continue;
    }

    let relativeAudioPath = (
      scene.audioPath || `projects/${slug}/audio/${scene.id}.mp3`
    ).replace(/\\/g, '/');
    let absoluteAudioPath = path.join(publicDir, relativeAudioPath);

    console.log(`  -> [${scene.id}] "${narration}"`);

    let realWordTimings: WordTiming[] = [];
    if (provider === 'custom') {
      const wavFallback = path.join(
        publicDir,
        'projects',
        slug,
        'audio',
        `${scene.id}.wav`
      );
      try {
        await fs.access(absoluteAudioPath);
      } catch {
        await fs.access(wavFallback);
        relativeAudioPath = `projects/${slug}/audio/${scene.id}.wav`;
        absoluteAudioPath = wavFallback;
      }
    } else if (provider === 'openai') {
      const cacheKey = crypto
        .createHash('sha256')
        .update(`openai|tts-1|${voice}|${narration}`)
        .digest('hex')
        .slice(0, 16);

      let hitCache = false;
      if (openAiCache[scene.id]?.key === cacheKey) {
        try {
          const stat = await fs.stat(absoluteAudioPath);
          if (stat.size >= 256) {
            hitCache = true;
          }
        } catch {
          hitCache = false;
        }
      }

      if (!hitCache) {
        const audioBuffer = await synthesizeWithOpenAI(narration, openAiKey!, voice);
        await fs.mkdir(path.dirname(absoluteAudioPath), { recursive: true });
        await fs.writeFile(absoluteAudioPath, audioBuffer);
        openAiCache[scene.id] = { key: cacheKey };
        await fs.writeFile(
          openAiCachePath,
          `${JSON.stringify(openAiCache, null, 2)}\n`,
          'utf-8'
        );
      }
    } else {
      const edgeScene = edgeResults?.get(scene.id);
      if (!edgeScene) {
        throw new Error(`Missing Edge TTS output for scene "${scene.id}".`);
      }
      if (edgeScene.skipped) {
        scene.words = [];
        continue;
      }
      relativeAudioPath = edgeScene.audioPath.replace(/\\/g, '/');
      absoluteAudioPath = path.join(publicDir, relativeAudioPath);
      realWordTimings = edgeScene.words;
    }

    const metadata = await parseFile(absoluteAudioPath);
    const durationSec = metadata.format.duration;
    if (
      typeof durationSec !== 'number' ||
      !Number.isFinite(durationSec) ||
      durationSec <= 0
    ) {
      throw new Error(`Unable to determine valid audio duration for ${absoluteAudioPath}`);
    }

    const durationMs = Math.round(durationSec * 1000);
    const usedRealBoundaries = realWordTimings.length > 0;
    const words = usedRealBoundaries
      ? realWordTimings
      : buildWeightedWordTimings(narration, durationMs);

    const transitionCompensation = transitionFrames / fps;
    const totalSceneSeconds = durationSec + BUFFER_SECONDS + transitionCompensation * 0.5;
    scene.audioPath = relativeAudioPath;
    scene.durationInFrames = Math.max(1, Math.ceil(totalSceneSeconds * fps));
    scene.words = words;

    console.log(
      `     Saved ${relativeAudioPath} (${durationSec.toFixed(2)}s -> ${scene.durationInFrames} frames @ ${fps}fps, ${words.length} words, boundaries=${usedRealBoundaries ? 'word-level' : 'weighted-fallback'})`
    );
  }

  await fs.writeFile(
    storyboardPath,
    `${JSON.stringify(storyboard, null, 2)}\n`,
    'utf-8'
  );
  console.log(`Updated ${storyboardPath} successfully.`);
}

main().catch((err: unknown) => {
  console.error('TTS generation failed:', err);
  process.exit(1);
});
