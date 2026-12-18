import type { Shot } from "../state/menuState.ts";

/** Same names as the VRM humanoid skeleton, so poses can move to a VRoid model. */
export const BONES = [
  "hips", "spine", "chest", "neck", "head",
  "leftUpperArm", "leftLowerArm", "leftHand",
  "rightUpperArm", "rightLowerArm", "rightHand",
  "leftUpperLeg", "leftLowerLeg", "leftFoot",
  "rightUpperLeg", "rightLowerLeg", "rightFoot",
] as const;
export type BoneName = (typeof BONES)[number];

type Degrees = [x: number, y: number, z: number];

export interface Pose {
  /** Which way the whole body faces. 0 = towards the camera, in degrees. */
  turn: number;
  bones: Partial<Record<BoneName, Degrees>>;
}

/**
 * Rotations from a T-pose (arms straight out).
 *   Upper arm:  z lowers it (left negative, right positive), x twists it
 *   Lower arm:  y bends the elbow (left negative, right positive)
 *   Legs:       negative x swings forward, positive x on the lower leg bends the knee
 *   Spine/head: x nods, y turns, z leans
 */
export const poses: Record<Shot, Pose> = {
  select: {
    turn: 12,
    bones: {
      hips: [0, 0, -4], spine: [0, 0, 5], chest: [-3, -4, 3], head: [3, -8, -5],
      leftUpperArm: [8, 8, -72], leftLowerArm: [0, -22, 0],
      rightUpperArm: [-12, -12, 58], rightLowerArm: [-30, 118, 0], rightHand: [0, 0, -18],
      leftUpperLeg: [-4, 0, 9], rightUpperLeg: [2, 0, 1],
    },
  },
  stats: {
    turn: 6,
    bones: {
      hips: [0, 0, 4], spine: [2, 0, -4], chest: [2, 0, -2], head: [6, -4, 5],
      leftUpperArm: [38, 4, -66], leftLowerArm: [0, -92, 0], leftHand: [0, -14, 0],
      rightUpperArm: [38, -4, 66], rightLowerArm: [0, 92, 0], rightHand: [0, 14, 0],
      leftUpperLeg: [0, 0, 2], rightUpperLeg: [-5, 0, -8], rightLowerLeg: [6, 0, 0],
    },
  },
  skills: {
    turn: -142,
    bones: {
      hips: [0, 0, -5], spine: [4, 8, 4], chest: [4, 14, 2], neck: [0, 12, 0], head: [4, 32, 4],
      leftUpperArm: [10, 0, -74], leftLowerArm: [0, -16, 0],
      rightUpperArm: [30, -18, 62], rightLowerArm: [-8, 104, 0], rightHand: [0, 20, 0],
      leftUpperLeg: [-6, 0, 5], rightUpperLeg: [4, 0, -5],
    },
  },
  equipment: {
    turn: 16,
    bones: {
      hips: [16, 0, 3], spine: [14, 0, 5], chest: [8, -6, 4], neck: [-12, 0, 0], head: [-16, -8, 8],
      leftUpperArm: [10, 24, -62], leftLowerArm: [0, -34, 0],
      rightUpperArm: [34, -10, 58], rightLowerArm: [-10, 112, 0], rightHand: [0, 16, 0],
      leftUpperLeg: [-22, 0, 6], leftLowerLeg: [12, 0, 0], rightUpperLeg: [-14, 0, -5],
    },
  },
};

/**
 * Not every bone arrives together: hips lead, then chest, head and hands.
 * Animators call this overlap. Values multiply the pose speed.
 */
export const boneSpeed: Partial<Record<BoneName, number>> = {
  hips: 1.15, spine: 1, chest: 0.9, neck: 0.8, head: 0.7,
  leftUpperArm: 0.85, leftLowerArm: 0.75, leftHand: 0.6,
  rightUpperArm: 0.8, rightLowerArm: 0.7, rightHand: 0.55,
};
