import { Quaternion, Vector3 } from "three";

/**
 * Hair and strap physics: a chain of points where each point
 *   1. keeps some of its speed           (inertia, reduced by drag)
 *   2. is pulled towards its rest pose   (stiffness)
 *   3. falls                             (gravity)
 *   4. stays a fixed distance from its parent
 *   5. is pushed out of collision spheres
 *
 * Speed is never stored. It is implied by (current - previous) position, a
 * technique called Verlet integration. VRM spring bones work the same way.
 */
export interface SpringSettings {
  stiffness: number;
  gravity: number;
  /** 0 = swings for ever, 1 = no momentum at all. */
  drag: number;
}

export interface Collider {
  center: Vector3;
  radius: number;
}

// Physics always advances in equal slices, whatever the screen's frame rate.
const STEP = 1 / 120;
const MAX_STEPS = 8;

const restDir = new Vector3();
const next = new Vector3();
const push = new Vector3();

export class SpringChain {
  readonly points: Vector3[];
  private readonly previous: Vector3[];
  private readonly segmentLength: number;
  private readonly localRest: Vector3;
  private leftover = 0;

  constructor(segments: number, segmentLength: number, localRest: Vector3) {
    this.points = Array.from({ length: segments + 1 }, () => new Vector3());
    this.previous = this.points.map(() => new Vector3());
    this.segmentLength = segmentLength;
    this.localRest = localRest.clone().normalize();
  }

  /** Lay the chain out in its rest pose with no speed. */
  reset(anchor: Vector3, rotation: Quaternion): void {
    restDir.copy(this.localRest).applyQuaternion(rotation);
    this.points.forEach((p, i) => {
      p.copy(anchor).addScaledVector(restDir, i * this.segmentLength);
      this.previous[i].copy(p);
    });
    this.leftover = 0;
  }

  update(
    anchor: Vector3,
    rotation: Quaternion,
    dt: number,
    settings: SpringSettings,
    colliders: readonly Collider[],
  ): void {
    this.leftover += dt;
    let steps = Math.floor(this.leftover / STEP);
    this.leftover -= steps * STEP;
    steps = Math.min(steps, MAX_STEPS);

    restDir.copy(this.localRest).applyQuaternion(rotation);
    for (let s = 0; s < steps; s++) this.step(anchor, settings, colliders);

    // Keep the root glued to the head even on frames with no physics step.
    this.points[0].copy(anchor);
  }

  private step(anchor: Vector3, s: SpringSettings, colliders: readonly Collider[]): void {
    this.points[0].copy(anchor);
    for (let i = 1; i < this.points.length; i++) {
      const point = this.points[i];
      const parent = this.points[i - 1];
      const prev = this.previous[i];

      next.copy(point).addScaledVector(push.subVectors(point, prev), 1 - s.drag);
      next.addScaledVector(restDir, s.stiffness * STEP);
      next.y -= s.gravity * STEP;
      this.keepLength(parent, next);

      for (const c of colliders) {
        push.subVectors(next, c.center);
        const distance = push.length();
        if (distance < c.radius && distance > 1e-6) {
          next.copy(c.center).addScaledVector(push, c.radius / distance);
          this.keepLength(parent, next);
        }
      }

      prev.copy(point);
      point.copy(next);
    }
  }

  private keepLength(parent: Vector3, p: Vector3): void {
    p.sub(parent);
    if (p.lengthSq() < 1e-12) p.copy(restDir);
    p.setLength(this.segmentLength).add(parent);
  }
}
