import { storyboardSchema } from './core/schema';
import type { StudioVideoProps } from './core/StudioVideo';

// AUTO-IMPORTS-START
import webviewStoryboardRaw from '../public/projects/webview-dev-workflow/storyboard.json';
import cosmosStoryboardRaw from '../public/projects/luoc-su-thoi-gian/storyboard.json';
import reactTipsStoryboardRaw from '../public/projects/demo-react-tips/storyboard.json';
// AUTO-IMPORTS-END

export interface RegisteredProject {
  id: string;
  props: StudioVideoProps;
}

export const REGISTERED_PROJECTS: RegisteredProject[] = [
  // AUTO-PROJECTS-START
  {
    id: 'webview-dev-workflow',
    props: storyboardSchema.parse(webviewStoryboardRaw),
  },
  {
    id: 'luoc-su-thoi-gian',
    props: storyboardSchema.parse(cosmosStoryboardRaw),
  },
  {
    id: 'demo-react-tips',
    props: storyboardSchema.parse(reactTipsStoryboardRaw),
  },
  // AUTO-PROJECTS-END
];
