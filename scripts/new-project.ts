import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  ASPECT_DIMENSIONS,
  ASPECT_PRESETS,
  DEFAULT_VOICE_BY_LANG,
  THEME_PRESETS,
  type AspectPresetValue,
  type SupportedLang,
  type ThemePresetValue,
} from '../src/core/constants';
import type { Storyboard } from '../src/core/types';
import {
  getProjectDir,
  getStoryboardPath,
  normalizeSlug,
  registerProjectInRegistry,
} from './lib/project';

function getArg(args: string[], prefix: string, fallback: string): string {
  const hit = args.find((a) => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length).trim() : fallback;
}

function isAspectPreset(val: string): val is AspectPresetValue {
  return (ASPECT_PRESETS as readonly string[]).includes(val);
}

function isThemePreset(val: string): val is ThemePresetValue {
  return (THEME_PRESETS as readonly string[]).includes(val);
}

function isSupportedLang(val: string): val is SupportedLang {
  return val === 'vi' || val === 'en';
}

function buildStarterScenes(lang: SupportedLang): Storyboard['scenes'] {
  if (lang === 'en') {
    return [
      {
        id: 'scene-1',
        type: 'kinetic-text',
        transition: 'fade',
        badge: '01 · INTRO',
        headline: 'Your Core Video Headline',
        subtext: 'One crisp sentence summarizing the problem or key takeaway.',
        narration:
          'This is your starter intro scene. Edit the narration and run npm run gen:tts to sync voiceover and captions automatically.',
        durationInFrames: 300,
        words: [],
        sfx: [{ atMs: 300, sound: 'pop', volume: 0.25 }],
      },
      {
        id: 'scene-2',
        type: 'flow-steps',
        transition: 'slide',
        badge: '02 · WORKFLOW',
        headline: 'Three Simple Production Steps',
        subtext: 'Edit everything in JSON without touching rendering code.',
        narration:
          'Step one, write your storyboard. Step two, generate synchronized voiceover. Step three, render a fast draft before final export.',
        flowSteps: [
          { label: '1. Write Script', description: 'Edit storyboard.json' },
          { label: '2. Generate Voice', description: 'Run npm run gen:tts' },
          { label: '3. Export Video', description: 'Draft 720p first, Final 1080p next' },
        ],
        durationInFrames: 360,
        words: [],
        sfx: [{ atMs: 400, sound: 'whoosh', volume: 0.2 }],
      },
      {
        id: 'scene-3',
        type: 'split-compare',
        transition: 'wipe',
        badge: '03 · SUMMARY',
        headline: 'Before vs. After Comparison',
        subtext: 'Ready to inspect live in Remotion Studio.',
        narration:
          'Run npm run studio to preview in your browser, or run npm run render:video to export a fast draft.',
        compareHeaders: { before: 'Manual Editing', after: 'Video Studio' },
        compareRows: [
          { criteria: 'Content Edits', before: 'Re-cut timeline', after: 'Edit one JSON line' },
          { criteria: 'Voice & Captions', before: 'Sync manually', after: 'Auto word-level sync' },
        ],
        durationInFrames: 300,
        words: [],
        sfx: [{ atMs: 600, sound: 'chime', volume: 0.25 }],
      },
    ];
  }

  return [
    {
      id: 'scene-1',
      type: 'kinetic-text',
      transition: 'fade',
      badge: '01 · INTRO',
      headline: 'Tiêu đề chính của video',
      subtext: 'Mô tả ngắn gọn 1 dòng về vấn đề hoặc thông điệp cốt lõi.',
      narration:
        'Đây là cảnh mở đầu mẫu. Bạn có thể sửa lời thoại và chạy gen:tts để tự động đồng bộ giọng đọc và phụ đề.',
      durationInFrames: 300,
      words: [],
      sfx: [{ atMs: 300, sound: 'pop', volume: 0.25 }],
    },
    {
      id: 'scene-2',
      type: 'flow-steps',
      transition: 'slide',
      badge: '02 · QUY TRÌNH',
      headline: 'Ba bước thực hiện đơn giản',
      subtext: 'Chỉnh sửa hoàn toàn bằng JSON mà không cần viết lại code.',
      narration:
        'Bước một viết kịch bản, bước hai tạo giọng đọc tự động, và bước ba xuất bản nháp để duyệt nhanh.',
      flowSteps: [
        { label: '1. Viết kịch bản', description: 'Chỉnh file storyboard.json' },
        { label: '2. Tạo giọng đọc', description: 'Chạy npm run gen:tts' },
        { label: '3. Xuất video', description: 'Draft 720p trước, Final 1080p sau' },
      ],
      durationInFrames: 360,
      words: [],
      sfx: [{ atMs: 400, sound: 'whoosh', volume: 0.2 }],
    },
    {
      id: 'scene-3',
      type: 'split-compare',
      transition: 'wipe',
      badge: '03 · TỔNG KẾT',
      headline: 'So sánh Trước và Sau',
      subtext: 'Sẵn sàng mở Remotion Studio để tinh chỉnh trực tiếp.',
      narration:
        'Chạy npm run studio để xem trước ngay trên trình duyệt, hoặc chạy npm run render:video để xuất bản nháp.',
      compareHeaders: { before: 'Cách cũ', after: 'Video Studio' },
      compareRows: [
        { criteria: 'Sửa nội dung', before: 'Dựng lại thủ công', after: 'Sửa 1 dòng JSON' },
        { criteria: 'Phụ đề & Giọng', before: 'Tự cắt ghép timeline', after: 'Tự đồng bộ từng từ' },
      ],
      durationInFrames: 300,
      words: [],
      sfx: [{ atMs: 600, sound: 'chime', volume: 0.25 }],
    },
  ];
}

function main(): void {
  const args = process.argv.slice(2);
  const rawSlug = args.find((a) => !a.startsWith('--'));
  if (!rawSlug) {
    console.error(
      'Usage: npm run new -- <slug> [--aspect=16:9|9:16|1:1|4:5] [--theme=clean-light|dark-tech|editorial-warm|cinema] [--lang=vi|en] [--fps=60] [--voice=<voice-id>]'
    );
    process.exit(1);
  }

  const slug = normalizeSlug(rawSlug);
  if (!slug || slug === 'studio-video' || slug === 'studiovideo') {
    console.error(
      `Invalid project slug "${rawSlug}". Use letters, numbers, and hyphens (e.g. "my-product-demo").`
    );
    process.exit(1);
  }

  const aspectRaw = getArg(args, '--aspect=', '16:9');
  if (!isAspectPreset(aspectRaw)) {
    console.error(
      `Invalid --aspect="${aspectRaw}". Allowed: ${ASPECT_PRESETS.join(', ')}`
    );
    process.exit(1);
  }

  const themeRaw = getArg(args, '--theme=', 'clean-light');
  if (!isThemePreset(themeRaw)) {
    console.error(
      `Invalid --theme="${themeRaw}". Allowed: ${THEME_PRESETS.join(', ')}`
    );
    process.exit(1);
  }

  const langRaw = getArg(args, '--lang=', 'vi');
  if (!isSupportedLang(langRaw)) {
    console.error(`Invalid --lang="${langRaw}". Allowed: vi, en`);
    process.exit(1);
  }

  const fpsRaw = Number.parseInt(getArg(args, '--fps=', '60'), 10);
  if (!Number.isInteger(fpsRaw) || fpsRaw < 15 || fpsRaw > 60) {
    console.error('Invalid --fps. Must be an integer between 15 and 60.');
    process.exit(1);
  }

  const dims = ASPECT_DIMENSIONS[aspectRaw];
  const isLandscape = dims.width > dims.height;
  const voice = getArg(args, '--voice=', DEFAULT_VOICE_BY_LANG[langRaw]);

  const projectRoot = process.cwd();
  const projectDir = getProjectDir(projectRoot, slug);
  const storyboardPath = getStoryboardPath(projectRoot, slug);

  if (fs.existsSync(storyboardPath)) {
    console.error(`Project "${slug}" already exists at ${storyboardPath}`);
    process.exit(1);
  }

  fs.mkdirSync(path.join(projectDir, 'images'), { recursive: true });
  fs.mkdirSync(path.join(projectDir, 'audio'), { recursive: true });

  const starter: Storyboard = {
    slug,
    title: slug
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' '),
    aspectPreset: aspectRaw,
    theme: themeRaw,
    captionStyle: isLandscape ? 'subtitle-bar' : 'karaoke-pill',
    audioProvider: 'edge-tts',
    voice,
    rate: '+8%',
    bgmPath: 'assets/bgm/bgm-tech.wav',
    sfxEnabled: true,
    fps: fpsRaw,
    width: dims.width,
    height: dims.height,
    transitionFrames: Math.round((fpsRaw / 60) * 20),
    accentColor: themeRaw === 'clean-light' ? '#0284C7' : '#38BDF8',
    scenes: buildStarterScenes(langRaw),
  };

  fs.writeFileSync(storyboardPath, `${JSON.stringify(starter, null, 2)}\n`, 'utf-8');
  registerProjectInRegistry(projectRoot, slug);

  console.log(`Created new project "${slug}" (${aspectRaw}, ${themeRaw}, lang=${langRaw}):`);
  console.log(`  Storyboard: public/projects/${slug}/storyboard.json`);
  console.log(`  Registered: src/projects.ts`);
  console.log('\nNext steps:');
  console.log(`  1. npm run gen:tts -- ${slug}`);
  console.log(`  2. npm run preview:frames -- ${slug}`);
  console.log(`  3. npm run studio`);
  console.log(`  4. npm run render:video -- ${slug}`);
}

main();
