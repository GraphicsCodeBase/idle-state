import type { Shot } from "../state/menuState.ts";

/**
 * One saved camera position per screen, in metres. The mannequin stands at
 * x = 0 and is about 1.65 m tall.
 */
export interface CameraShot {
  /** Aim point. x > 0 looks to the character's side, which places them on the left. */
  aim: [x: number, y: number, z: number];
  /** How far in front of the aim point the camera sits. */
  distance: number;
  /** Raises the camera above the aim point, so it looks slightly down. */
  height: number;
  /** Field of view in degrees. Small = flatter, more "illustrated" look. */
  fov: number;
}

export const shots: Record<Shot, CameraShot> = {
  select: { aim: [0.46, 1.1, 0], distance: 3.3, height: 0, fov: 26 },
  stats: { aim: [0.6, 1.14, 0], distance: 3.0, height: 0.03, fov: 26 },
  skills: { aim: [0.46, 1.2, 0], distance: 2.25, height: 0.12, fov: 26 },
  equipment: { aim: [0.42, 1.24, 0.1], distance: 1.9, height: 0.16, fov: 26 },
};
