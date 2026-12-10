import * as fs from 'node:fs';
import * as path from 'node:path';
import { storyboardSchema } from '../src/core/schema';
import {
  getStoryboardPath,
  listProjectSlugs,
  listRegisteredSlugs,
  normalizeSlug,
} from './lib/project';

function isRemoteUrl(assetPath: string): boolean {
  return /^https?:\/\//i.test(assetPath) || assetPath.startsWith('data:');
}

function checkLocalAsset(
  publicDir: string,
  assetPath: string | undefined,
  label: string,
  errors: string[]
): void {
  if (!assetPath || isRemoteUrl(assetPath)) {
    return;
  }
  const normalized = assetPath.replace(/^\/+/, '').replace(/\\/g, '/');
  const absPath = path.join(publicDir, normalized);
  if (!fs.existsSync(absPath)) {
    errors.push(`Missing asset for ${label}: public/${normalized}`);
  }
}

function validateProject(projectRoot: string, slug: string): {
  errors: string[];
  warnings: string[];
} {
  const errors: string[] = [];
  const warnings: string[] = [];
  const publicDir = path.join(projectRoot, 'public');
  const sbPath = getStoryboardPath(projectRoot, slug);

  if (!fs.existsSync(sbPath)) {
    errors.push(`Storyboard not found: ${sbPath}`);
    return { errors, warnings };
  }

  let raw: unknown;
  try {
    raw = JSON.parse(fs.readFileSync(sbPath, 'utf-8'));
  } catch (err) {
    errors.push(
      `Invalid JSON: ${err instanceof Error ? err.message : String(err)}`
    );
    return { errors, warnings };
  }

  const parsed = storyboardSchema.safeParse(raw);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      errors.push(`Schema error at "${issue.path.join('.')}": ${issue.message}`);
    }
    return { errors, warnings };
  }

  const sb = parsed.data;

  if (sb.slug !== slug) {
    warnings.push(
      `storyboard.slug ("${sb.slug}") differs from folder name ("${slug}").`
    );
  }

  if (sb.scenes.length === 0) {
    errors.push('Storyboard must have at least 1 scene.');
  }

  checkLocalAsset(publicDir, sb.bgmPath, 'bgmPath', errors);

  const seenIds = new Set<string>();
  for (const scene of sb.scenes) {
    if (seenIds.has(scene.id)) {
      errors.push(`Duplicate scene id "${scene.id}".`);
    }
    seenIds.add(scene.id);

    if (
      sb.scenes.length > 1 &&
      sb.transitionFrames > 0 &&
      scene.durationInFrames <= sb.transitionFrames
    ) {
      errors.push(
        `Scene "${scene.id}" durationInFrames (${scene.durationInFrames}) must be greater than transitionFrames (${sb.transitionFrames}).`
      );
    }

    if (scene.type === 'custom' && !scene.packId) {
      errors.push(`Scene "${scene.id}" has type "custom" without a packId.`);
    }

    checkLocalAsset(publicDir, scene.audioPath, `${scene.id}.audioPath`, errors);
    checkLocalAsset(publicDir, scene.imagePath, `${scene.id}.imagePath`, errors);
    checkLocalAsset(
      publicDir,
      scene.model3d?.modelPath,
      `${scene.id}.model3d.modelPath`,
      errors
    );
    checkLocalAsset(
      publicDir,
      scene.videoCutout?.videoPath,
      `${scene.id}.videoCutout.videoPath`,
      errors
    );

    if (scene.narration.trim().length > 0 && !scene.audioPath) {
      warnings.push(
        `Scene "${scene.id}" has narration but no audioPath yet (run: npm run gen:tts -- ${slug}).`
      );
    }
  }

  return { errors, warnings };
}

function main(): void {
  const args = process.argv.slice(2);
  const rawSlug = args.find((a) => !a.startsWith('--'));
  const validateAll = args.includes('--all');
  const projectRoot = process.cwd();

  const diskSlugs = listProjectSlugs(projectRoot);
  const registeredSlugs = listRegisteredSlugs(projectRoot);
  const slugs = rawSlug
    ? [normalizeSlug(rawSlug)]
    : validateAll
      ? diskSlugs
      : diskSlugs.filter((slug) => registeredSlugs.has(slug));

  if (slugs.length === 0) {
    console.log(
      validateAll
        ? 'No projects found in public/projects/ to validate.'
        : 'No registered projects in src/projects.ts to validate (pass --all or a <slug> to inspect unregistered folders).'
    );
    return;
  }

  let hasErrors = false;
  console.log('\n=== Video Studio Storyboard Validation ===');

  for (const slug of slugs) {
    const { errors, warnings } = validateProject(projectRoot, slug);
    if (errors.length === 0) {
      console.log(`[OK]   ${slug}`);
    } else {
      hasErrors = true;
      console.log(`[FAIL] ${slug}`);
      for (const err of errors) {
        console.log(`       - ERROR: ${err}`);
      }
    }
    for (const warn of warnings) {
      console.log(`       - WARN:  ${warn}`);
    }
  }
  console.log('');

  if (hasErrors) {
    process.exit(1);
  }
}

main();
