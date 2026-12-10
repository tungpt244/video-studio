import { storyboardSchema } from './core/schema';
import type { StudioVideoProps } from './core/StudioVideo';

// AUTO-IMPORTS-START
// AUTO-IMPORTS-END

export interface RegisteredProject {
  id: string;
  props: StudioVideoProps;
}

function registerSafe(
  id: string,
  raw: unknown
): RegisteredProject | null {
  const parsed = storyboardSchema.safeParse(raw);
  if (!parsed.success) {
    console.error(
      `[video-studio] Invalid storyboard for project "${id}":`,
      parsed.error.issues
    );
    return null;
  }
  return { id, props: parsed.data };
}

const RAW_PROJECTS: Array<RegisteredProject | null> = [
  // AUTO-PROJECTS-START
  // AUTO-PROJECTS-END
];

export const REGISTERED_PROJECTS: RegisteredProject[] = RAW_PROJECTS.filter(
  (item): item is RegisteredProject => item !== null
);

// Exported for auto-generated project entries to avoid unused-helper warnings when empty.
export { registerSafe };
