import * as fs from 'node:fs/promises';
import * as path from 'node:path';

const SAMPLE_RATE = 44_100;

function encodeWavPcm16(samples: Float32Array, sampleRate: number): Buffer {
  const numSamples = samples.length;
  const dataByteLength = numSamples * 2;
  const buffer = Buffer.alloc(44 + dataByteLength);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataByteLength, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // PCM chunk size
  buffer.writeUInt16LE(1, 20); // PCM format
  buffer.writeUInt16LE(1, 22); // Mono
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataByteLength, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i] ?? 0));
    buffer.writeInt16LE(Math.round(clamped * 32_767), 44 + i * 2);
  }

  return buffer;
}

function generateBgmTech(durationSec: number): Float32Array {
  const totalSamples = Math.floor(durationSec * SAMPLE_RATE);
  const samples = new Float32Array(totalSamples);

  // Lo-fi ambient chord progression: Am9 -> Fmaj7 -> Cmaj7 -> G6 (16s full cycle)
  const chords: number[][] = [
    [110.0, 220.0, 261.63, 329.63, 493.88],
    [87.31, 174.61, 220.0, 261.63, 329.63],
    [130.81, 261.63, 329.63, 392.0, 493.88],
    [98.0, 196.0, 246.94, 293.66, 329.63],
  ];

  const chordDurationSec = 4.0;
  const fadeEdgeSec = 0.6;
  let lastLowpass = 0;
  const alpha = 0.04;

  for (let i = 0; i < totalSamples; i++) {
    const t = i / SAMPLE_RATE;
    const chordFloat = (t / chordDurationSec) % chords.length;
    const chordIdx = Math.floor(chordFloat);
    const nextChordIdx = (chordIdx + 1) % chords.length;
    const localPhase = chordFloat - chordIdx;

    const crossfade = localPhase > 0.75 ? (localPhase - 0.75) / 0.25 : 0;

    const currentChord = chords[chordIdx] ?? chords[0]!;
    const nextChord = chords[nextChordIdx] ?? chords[0]!;

    let raw = 0;
    for (let n = 0; n < currentChord.length; n++) {
      const f1 = currentChord[n] ?? 220;
      const f2 = nextChord[n] ?? 220;
      const amp = n === 0 ? 0.22 : 0.14;
      const detune = Math.sin(2 * Math.PI * (f1 * 1.003) * t) * 0.45;
      const s1 = (Math.sin(2 * Math.PI * f1 * t) + detune) * amp;
      const s2 =
        (Math.sin(2 * Math.PI * f2 * t) +
          Math.sin(2 * Math.PI * (f2 * 1.003) * t) * 0.45) *
        amp;
      raw += s1 * (1 - crossfade) + s2 * crossfade;
    }

    const beatPulse = 0.82 + 0.18 * Math.sin(2 * Math.PI * 2.0 * t - Math.PI / 2);
    lastLowpass = lastLowpass + alpha * (raw - lastLowpass);

    let edgeEnv = 1;
    if (t < fadeEdgeSec) {
      edgeEnv = t / fadeEdgeSec;
    } else if (t > durationSec - fadeEdgeSec) {
      edgeEnv = (durationSec - t) / fadeEdgeSec;
    }

    samples[i] = lastLowpass * beatPulse * edgeEnv * 0.55;
  }

  return samples;
}

function generateWhoosh(durationSec: number): Float32Array {
  const totalSamples = Math.floor(durationSec * SAMPLE_RATE);
  const samples = new Float32Array(totalSamples);

  let seed = 1337;
  let lp1 = 0;
  let lp2 = 0;

  for (let i = 0; i < totalSamples; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const white = (seed / 0xffffffff) * 2 - 1;

    const progress = i / totalSamples;
    const envelope = Math.sin(Math.PI * progress) ** 1.4;
    const cutoff = 0.03 + 0.24 * Math.sin(Math.PI * progress);

    lp1 = lp1 + cutoff * (white - lp1);
    lp2 = lp2 + cutoff * (lp1 - lp2);

    const sub = Math.sin(2 * Math.PI * (90 + 140 * progress) * (i / SAMPLE_RATE)) * 0.18;
    samples[i] = (lp2 * 0.85 + sub) * envelope * 0.85;
  }

  return samples;
}

function generatePop(durationSec: number): Float32Array {
  const totalSamples = Math.floor(durationSec * SAMPLE_RATE);
  const samples = new Float32Array(totalSamples);

  let phase = 0;
  for (let i = 0; i < totalSamples; i++) {
    const t = i / SAMPLE_RATE;
    const progress = i / totalSamples;
    const freq = 640 * Math.exp(-progress * 4.5) + 180;
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;

    const attack = Math.min(1, t / 0.004);
    const decay = Math.exp(-progress * 5.2);
    samples[i] = Math.sin(phase) * attack * decay * 0.75;
  }

  return samples;
}

function generateClick(durationSec: number): Float32Array {
  const totalSamples = Math.floor(durationSec * SAMPLE_RATE);
  const samples = new Float32Array(totalSamples);

  for (let i = 0; i < totalSamples; i++) {
    const t = i / SAMPLE_RATE;
    const progress = i / totalSamples;
    const env = Math.exp(-progress * 11) * Math.min(1, t / 0.0015);
    const tone =
      Math.sin(2 * Math.PI * 1650 * t) * 0.6 +
      Math.sin(2 * Math.PI * 3200 * t) * 0.25;
    samples[i] = tone * env * 0.65;
  }

  return samples;
}

function generateChime(durationSec: number): Float32Array {
  const totalSamples = Math.floor(durationSec * SAMPLE_RATE);
  const samples = new Float32Array(totalSamples);
  const half = Math.floor(totalSamples * 0.36);

  for (let i = 0; i < totalSamples; i++) {
    const t = i / SAMPLE_RATE;
    const note1 = Math.sin(2 * Math.PI * 659.25 * t) * Math.exp(-(i / totalSamples) * 5.5);
    const t2 = Math.max(0, (i - half) / SAMPLE_RATE);
    const note2 =
      i >= half
        ? Math.sin(2 * Math.PI * 987.77 * t2) * Math.exp(-(t2 / (durationSec * 0.64)) * 4.5)
        : 0;
    samples[i] = (note1 * 0.45 + note2 * 0.55) * 0.65;
  }

  return samples;
}

function generateBgmCosmos(durationSec: number): Float32Array {
  const totalSamples = Math.floor(durationSec * SAMPLE_RATE);
  const samples = new Float32Array(totalSamples);

  // Cosmic Ambient progression: Dm9 -> Bbmaj7 -> Fmaj7 -> Csus2 (24s full cycle)
  const chords: number[][] = [
    [73.42, 146.83, 220.0, 261.63, 329.63],
    [58.27, 116.54, 174.61, 220.0, 293.66],
    [87.31, 174.61, 220.0, 261.63, 329.63],
    [65.41, 130.81, 196.0, 293.66, 392.0],
  ];

  const chordDurationSec = 6.0;
  const fadeEdgeSec = 1.2;
  let lastLowpass = 0;
  const alpha = 0.025;

  for (let i = 0; i < totalSamples; i++) {
    const t = i / SAMPLE_RATE;
    const chordFloat = (t / chordDurationSec) % chords.length;
    const chordIdx = Math.floor(chordFloat);
    const nextChordIdx = (chordIdx + 1) % chords.length;
    const localPhase = chordFloat - chordIdx;
    const crossfade = localPhase > 0.7 ? (localPhase - 0.7) / 0.3 : 0;

    const currentChord = chords[chordIdx] ?? chords[0]!;
    const nextChord = chords[nextChordIdx] ?? chords[0]!;

    let raw = 0;
    for (let n = 0; n < currentChord.length; n++) {
      const f1 = currentChord[n] ?? 146.83;
      const f2 = nextChord[n] ?? 146.83;
      const amp = n === 0 ? 0.24 : n === 4 ? 0.08 : 0.14;
      const s1 =
        (Math.sin(2 * Math.PI * f1 * t) +
          Math.sin(2 * Math.PI * (f1 * 1.004) * t) * 0.4) *
        amp;
      const s2 =
        (Math.sin(2 * Math.PI * f2 * t) +
          Math.sin(2 * Math.PI * (f2 * 1.004) * t) * 0.4) *
        amp;
      raw += s1 * (1 - crossfade) + s2 * crossfade;
    }

    const swell = 0.78 + 0.22 * Math.sin(2 * Math.PI * 0.25 * t);
    const shimmer =
      Math.sin(2 * Math.PI * 587.33 * t) *
      0.018 *
      (0.5 + 0.5 * Math.sin(2 * Math.PI * 0.18 * t));

    lastLowpass = lastLowpass + alpha * (raw + shimmer - lastLowpass);

    let edgeEnv = 1;
    if (t < fadeEdgeSec) {
      edgeEnv = t / fadeEdgeSec;
    } else if (t > durationSec - fadeEdgeSec) {
      edgeEnv = (durationSec - t) / fadeEdgeSec;
    }

    samples[i] = lastLowpass * swell * edgeEnv * 0.58;
  }

  return samples;
}

async function fileExists(targetPath: string): Promise<boolean> {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const skipExisting = args.includes('--skip-existing');

  const bgmDir = path.join(process.cwd(), 'public', 'assets', 'bgm');
  const sfxDir = path.join(process.cwd(), 'public', 'assets', 'sfx');
  await fs.mkdir(bgmDir, { recursive: true });
  await fs.mkdir(sfxDir, { recursive: true });

  const assets: Array<{ dir: string; name: string; build: () => Float32Array }> = [
    // 32s = 2 exact 16s chord cycles for seamless looping
    { dir: bgmDir, name: 'bgm-tech.wav', build: () => generateBgmTech(32) },
    // 48s = 2 exact 24s chord cycles for seamless looping
    { dir: bgmDir, name: 'bgm-cosmos.wav', build: () => generateBgmCosmos(48) },
    { dir: sfxDir, name: 'whoosh.wav', build: () => generateWhoosh(0.35) },
    { dir: sfxDir, name: 'pop.wav', build: () => generatePop(0.12) },
    { dir: sfxDir, name: 'click.wav', build: () => generateClick(0.06) },
    { dir: sfxDir, name: 'chime.wav', build: () => generateChime(0.42) },
  ];

  for (const asset of assets) {
    const outPath = path.join(asset.dir, asset.name);
    if (skipExisting && (await fileExists(outPath))) {
      console.log(`Skipped existing ${outPath}`);
      continue;
    }
    const wavBuffer = encodeWavPcm16(asset.build(), SAMPLE_RATE);
    await fs.writeFile(outPath, wavBuffer);
    console.log(`Generated ${outPath} (${(wavBuffer.byteLength / 1024).toFixed(1)} KB)`);
  }
}

main().catch((err: unknown) => {
  console.error('SFX generation failed:', err);
  process.exit(1);
});
