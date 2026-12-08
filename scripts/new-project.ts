import * as fs from 'node:fs';
import * as path from 'node:path';
import { ASPECT_DIMENSIONS } from '../src/core/layout';
import type { AspectPreset, Storyboard, ThemePreset } from '../src/core/types';

function getArg(args: string[], prefix: string, fallback: string): string {
  const hit = args.find((a) => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : fallback;
}

function toCamel(slug: string): string {
  return slug.replace(/-([a-z0-9])/gi, (_, ch: string) => ch.toUpperCase());
}

function registerProject(projectRoot: string, slug: string): void {
  const registryPath = path.join(projectRoot, 'src', 'projects.ts');
  if (!fs.existsSync(registryPath)) {
    return;
  }

  let content = fs.readFileSync(registryPath, 'utf-8');
  if (content.includes(`id: '${slug}'`)) {
    return;
  }

  const varName = `${toCamel(slug)}StoryboardRaw`;
  const importLine = `import ${varName} from '../public/projects/${slug}/storyboard.json';`;
  const entryBlock = `  {\n    id: '${slug}',\n    props: storyboardSchema.parse(${varName}),\n  },`;

  content = content.replace(
    '// AUTO-IMPORTS-END',
    `${importLine}\n// AUTO-IMPORTS-END`
  );
  content = content.replace(
    '  // AUTO-PROJECTS-END',
    `${entryBlock}\n  // AUTO-PROJECTS-END`
  );

  fs.writeFileSync(registryPath, content, 'utf-8');
}

function main(): void {
  const args = process.argv.slice(2);
  const rawSlug = args.find((a) => !a.startsWith('--'));
  if (!rawSlug) {
    console.error(
      'Usage: pnpm new <slug> [--aspect=16:9|9:16|1:1|4:5] [--theme=clean-light|dark-tech|editorial-warm|cinema]'
    );
    process.exit(1);
  }

  const slug = rawSlug
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const aspect = getArg(args, '--aspect=', '16:9') as AspectPreset;
  const dims = ASPECT_DIMENSIONS[aspect] ?? ASPECT_DIMENSIONS['16:9'];
  const theme = getArg(args, '--theme=', 'clean-light') as ThemePreset;
  const isLandscape = dims.width > dims.height;

  const projectRoot = process.cwd();
  const projectDir = path.join(projectRoot, 'public', 'projects', slug);
  const storyboardPath = path.join(projectDir, 'storyboard.json');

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
    aspectPreset: aspect,
    theme,
    captionStyle: isLandscape ? 'subtitle-bar' : 'karaoke-pill',
    voice: 'vi-VN-NamMinhNeural',
    rate: '+8%',
    bgmPath: 'assets/bgm/bgm-tech.wav',
    sfxEnabled: true,
    fps: 60,
    width: dims.width,
    height: dims.height,
    transitionFrames: 20,
    accentColor: theme === 'clean-light' ? '#0284C7' : '#38BDF8',
    scenes: [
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
          { label: '2. Tạo giọng đọc', description: 'Chạy pnpm gen:tts' },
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
          'Chạy pnpm studio để xem trước ngay trên trình duyệt, hoặc chạy pnpm render:video để xuất bản nháp.',
        compareHeaders: { before: 'Cách cũ', after: 'Video Studio' },
        compareRows: [
          { criteria: 'Sửa nội dung', before: 'Dựng lại thủ công', after: 'Sửa 1 dòng JSON' },
          { criteria: 'Phụ đề & Giọng', before: 'Tự cắt ghép timeline', after: 'Tự đồng bộ từng từ' },
        ],
        durationInFrames: 300,
        words: [],
        sfx: [{ atMs: 600, sound: 'chime', volume: 0.25 }],
      },
    ],
  };

  fs.writeFileSync(storyboardPath, `${JSON.stringify(starter, null, 2)}\n`, 'utf-8');
  registerProject(projectRoot, slug);

  console.log(`Created new project "${slug}" (${aspect}, ${theme}):`);
  console.log(`  Storyboard: public/projects/${slug}/storyboard.json`);
  console.log(`  Registered: src/projects.ts`);
  console.log('\nNext steps:');
  console.log(`  1. pnpm gen:tts ${slug}`);
  console.log(`  2. pnpm studio`);
  console.log(`  3. pnpm render:video ${slug}`);
}

main();
