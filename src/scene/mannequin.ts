import {
  BackSide, BufferGeometry, CapsuleGeometry, Color, DataTexture, Group, Mesh,
  MeshBasicMaterial, MeshToonMaterial, NearestFilter, Object3D, RedFormat, SphereGeometry, Vector3,
} from "three";
import { SpringChain } from "../motion/spring.ts";
import type { BoneName } from "./poses.ts";

/** A hair tail or strap: visible segments plus the physics chain driving them. */
export interface Dangle {
  anchor: Object3D;
  chain: SpringChain;
  segments: Mesh[];
}

export interface Mannequin {
  /** Holds the body and turns as a whole. */
  body: Group;
  /** Physics-driven parts live outside the body because they move in world space. */
  loose: Group;
  bones: Record<BoneName, Object3D>;
  dangles: Dangle[];
  accent: MeshToonMaterial;
  dispose: () => void;
}

/** Three flat brightness steps instead of a smooth gradient: the cel-shaded look. */
function toonSteps(): DataTexture {
  const t = new DataTexture(new Uint8Array([95, 175, 255]), 3, 1, RedFormat);
  t.minFilter = t.magFilter = NearestFilter;
  t.needsUpdate = true;
  return t;
}

/** Outline trick: draw the mesh again, puffed out along its normals, back faces only. */
function outlineMaterial(width: number): MeshBasicMaterial {
  const m = new MeshBasicMaterial({ color: "#08090b", side: BackSide });
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      "#include <begin_vertex>",
      `vec3 transformed = position + normalize(normal) * ${width.toFixed(4)};`,
    );
  };
  return m;
}

export function buildMannequin(): Mannequin {
  const steps = toonSteps();
  const skin = new MeshToonMaterial({ color: "#8d929a", gradientMap: steps });
  const joint = new MeshToonMaterial({ color: "#33373d", gradientMap: steps });
  const accent = new MeshToonMaterial({ color: new Color("#7fd0e6"), gradientMap: steps });
  const outline = outlineMaterial(0.005);
  const geometries: BufferGeometry[] = [];

  const body = new Group();
  const loose = new Group();
  const bones = {} as Record<BoneName, Object3D>;

  const bone = (name: BoneName, parent: Object3D, x: number, y: number, z: number) => {
    const b = new Object3D();
    b.name = name;
    b.position.set(x, y, z);
    parent.add(b);
    bones[name] = b;
    return b;
  };

  const addMesh = (parent: Object3D, g: BufferGeometry, material: MeshToonMaterial) => {
    geometries.push(g);
    const mesh = new Mesh(g, material);
    mesh.add(new Mesh(g, outline));
    parent.add(mesh);
    return mesh;
  };

  /** A sphere, optionally stretched. The stretch is baked in so outlines stay even. */
  const ball = (
    parent: Object3D, material: MeshToonMaterial, r: number,
    at: [number, number, number] = [0, 0, 0], stretch: [number, number, number] = [1, 1, 1],
  ) => {
    const g = new SphereGeometry(r, 28, 20);
    g.scale(...stretch);
    g.translate(...at);
    return addMesh(parent, g, material);
  };

  /** A capsule running from the bone's origin to the given local point. */
  const limb = (parent: Object3D, to: [number, number, number], r: number, material = skin) => {
    const end = new Vector3(...to);
    const g = new CapsuleGeometry(r, Math.max(0.01, end.length() - r * 1.2), 6, 18);
    const holder = new Object3D();
    holder.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), end.clone().normalize());
    g.applyQuaternion(holder.quaternion);
    g.translate(end.x / 2, end.y / 2, end.z / 2);
    return addMesh(parent, g, material);
  };

  // Torso
  const hips = bone("hips", body, 0, 0.93, 0);
  ball(hips, skin, 0.125, [0, -0.01, 0], [1.12, 0.85, 0.85]);
  const spine = bone("spine", hips, 0, 0.1, 0);
  ball(spine, joint, 0.085, [0, 0.03, 0], [1.05, 1.1, 0.82]);
  const chest = bone("chest", spine, 0, 0.12, 0);
  ball(chest, skin, 0.13, [0, 0.07, 0], [1.02, 1, 0.8]);
  ball(chest, accent, 0.035, [0, 0.1, 0.09], [1, 1, 0.6]);
  const neck = bone("neck", chest, 0, 0.19, 0);
  limb(neck, [0, 0.09, 0], 0.034, joint);

  // Head, with a visor so you can tell which way it faces
  const head = bone("head", neck, 0, 0.07, 0);
  ball(head, skin, 0.115, [0, 0.115, 0.005], [0.9, 1.08, 0.98]);
  ball(head, accent, 0.1, [0, 0.115, 0.032], [0.96, 0.4, 0.98]);

  // Arms and legs, mirrored
  for (const side of ["left", "right"] as const) {
    const m = side === "left" ? 1 : -1;

    const upperArm = bone(`${side}UpperArm`, chest, 0.145 * m, 0.13, 0);
    ball(upperArm, joint, 0.045);
    limb(upperArm, [0.24 * m, 0, 0], 0.036);
    const lowerArm = bone(`${side}LowerArm`, upperArm, 0.24 * m, 0, 0);
    ball(lowerArm, joint, 0.034);
    limb(lowerArm, [0.22 * m, 0, 0], 0.031);
    const hand = bone(`${side}Hand`, lowerArm, 0.22 * m, 0, 0);
    ball(hand, joint, 0.045, [0.05 * m, 0, 0.005], [1.15, 0.5, 0.8]);

    const upperLeg = bone(`${side}UpperLeg`, hips, 0.082 * m, -0.05, 0);
    ball(upperLeg, joint, 0.068);
    limb(upperLeg, [0, -0.41, 0], 0.066);
    const lowerLeg = bone(`${side}LowerLeg`, upperLeg, 0, -0.41, 0);
    ball(lowerLeg, joint, 0.052);
    limb(lowerLeg, [0, -0.4, 0], 0.046);
    const foot = bone(`${side}Foot`, lowerLeg, 0, -0.4, 0);
    ball(foot, joint, 0.055, [0, -0.035, 0.05], [0.8, 0.6, 1.9]);
  }

  const dangles: Dangle[] = [];
  const dangle = (
    parent: Object3D, at: [number, number, number], rest: [number, number, number],
    count: number, length: number, thick: number, thin: number,
  ) => {
    const anchor = new Object3D();
    anchor.position.set(...at);
    parent.add(anchor);
    const segments = Array.from({ length: count }, (_, i) => {
      const r = thick + (thin - thick) * (i / (count - 1));
      const g = new CapsuleGeometry(r, length, 5, 14);
      const mesh = addMesh(loose, g, accent);
      mesh.frustumCulled = false;
      return mesh;
    });
    dangles.push({ anchor, segments, chain: new SpringChain(count, length, new Vector3(...rest)) });
  };

  ball(head, joint, 0.036, [0, 0.185, -0.105]);
  dangle(head, [0, 0.185, -0.13], [0, -0.75, -0.65], 8, 0.07, 0.042, 0.012); // ponytail
  dangle(head, [0.098, 0.15, 0.045], [0.04, -1, 0.06], 5, 0.045, 0.019, 0.008); // side locks
  dangle(head, [-0.098, 0.15, 0.045], [-0.04, -1, 0.06], 5, 0.045, 0.019, 0.008);
  dangle(hips, [0.11, 0.06, -0.085], [0.1, -1, -0.15], 5, 0.06, 0.014, 0.01); // belt straps
  dangle(hips, [-0.11, 0.06, -0.085], [-0.1, -1, -0.15], 5, 0.06, 0.014, 0.01);

  return {
    body, loose, bones, dangles, accent,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      [skin, joint, accent, outline].forEach((m) => m.dispose());
      steps.dispose();
    },
  };
}
