import type { SceneItem, Storyboard } from './types';

/**
 * Clamps transition duration so it never equals or exceeds the shortest scene
 * (preventing TransitionSeries overlap crashes when props are edited dynamically).
 */
export function getEffectiveTransitionFrames(
  scenes: ReadonlyArray<Pick<SceneItem, 'durationInFrames'>>,
  transitionFrames: number
): number {
  if (scenes.length <= 1 || transitionFrames <= 0) {
    return 0;
  }
  const minSceneFrames = scenes.reduce(
    (min, scene) => Math.min(min, Math.max(1, scene.durationInFrames)),
    Number.POSITIVE_INFINITY
  );
  return Math.max(
    0,
    Math.min(Math.floor(transitionFrames), minSceneFrames - 1)
  );
}

/**
 * Computes total composition duration in frames accounting for TransitionSeries overlaps.
 */
export function calculateTotalFrames(
  props: Pick<Storyboard, 'scenes' | 'transitionFrames'>
): number {
  if (props.scenes.length === 0) {
    return 1;
  }
  const sumFrames = props.scenes.reduce(
    (total, scene) => total + Math.max(scene.durationInFrames, 1),
    0
  );
  const effectiveTransition = getEffectiveTransitionFrames(
    props.scenes,
    props.transitionFrames
  );
  const overlap = Math.max(props.scenes.length - 1, 0) * effectiveTransition;
  return Math.max(sumFrames - overlap, 1);
}
