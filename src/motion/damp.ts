/**
 * The one idea behind most of the smooth movement in this project.
 *
 * Every frame, cover a fraction of the distance that is left. `speed` is how
 * eager the movement is (higher = snappier) and `dt` is the time since the last
 * frame, so 60 fps and 144 fps screens arrive at the same moment.
 *
 * It always starts from the CURRENT value, so changing the target halfway
 * through bends the movement instead of making it jump.
 */
export function dampFactor(speed: number, dt: number): number {
  return 1 - Math.exp(-speed * dt);
}

export function damp(current: number, target: number, speed: number, dt: number): number {
  return current + (target - current) * dampFactor(speed, dt);
}

/** After a hitch or a hidden tab, dt can be seconds long. Cap it so nothing leaps. */
export const MAX_DT = 1 / 20;
