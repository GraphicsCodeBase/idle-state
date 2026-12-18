import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { Color, Euler, MathUtils, Quaternion, Vector3 } from "three";
import { damp, dampFactor, MAX_DT } from "../motion/damp.ts";
import type { Collider } from "../motion/spring.ts";
import { type Shot, useAgent, useMenu } from "../state/menuState.ts";
import { buildMannequin } from "./mannequin.ts";
import { BONES, type BoneName, boneSpeed, poses } from "./poses.ts";

const toQuaternion = ([x, y, z]: [number, number, number]) =>
  new Quaternion().setFromEuler(
    new Euler(MathUtils.degToRad(x), MathUtils.degToRad(y), MathUtils.degToRad(z), "ZYX"),
  );

// Convert every pose once at load, not every frame.
const targets = Object.fromEntries(
  Object.entries(poses).map(([shot, pose]) => [
    shot,
    BONES.map((name) => toQuaternion(pose.bones[name] ?? [0, 0, 0])),
  ]),
) as Record<Shot, Quaternion[]>;

/** Breathing and weight shifting, in radians, layered on top of whichever pose is active. */
function idle(name: BoneName, t: number, out: Euler): boolean {
  switch (name) {
    case "hips": out.set(0, Math.sin(t * 0.7) * 0.025, Math.sin(t * 0.7) * 0.018); return true;
    case "spine": out.set(Math.sin(t * 1.7) * 0.012, 0, -Math.sin(t * 0.7) * 0.016); return true;
    case "chest": out.set(-Math.sin(t * 1.7) * 0.022, 0, 0); return true;
    case "head": out.set(Math.sin(t * 1.7 - 0.6) * 0.016, Math.sin(t * 0.45) * 0.05, 0); return true;
    case "leftUpperArm": out.set(0, 0, Math.sin(t * 1.7 - 0.3) * 0.02); return true;
    case "rightUpperArm": out.set(0, 0, -Math.sin(t * 1.7 - 0.3) * 0.02); return true;
    case "leftHand": case "rightHand": out.set(0, 0, Math.sin(t * 1.1) * 0.06); return true;
    default: return false;
  }
}

// Reused every frame. Creating new objects here would trigger garbage-collection stutter.
const idleEuler = new Euler();
const idleQuat = new Quaternion();
const anchorPos = new Vector3();
const anchorQuat = new Quaternion();
const segmentDir = new Vector3();
const UP = new Vector3(0, 1, 0);

export function Character() {
  const agent = useAgent();
  const model = useMemo(buildMannequin, []);
  const accentTarget = useMemo(() => new Color(agent.accent), [agent.accent]);

  const anim = useRef({
    time: 0,
    turn: poses.select.turn,
    /** The blended pose without the idle layer, so idle never accumulates. */
    base: targets.select.map((q) => q.clone()),
    hairReady: false,
  });

  const colliders = useMemo(
    () => [
      { bone: model.bones.head, offset: new Vector3(0, 0.115, 0), radius: 0.112 },
      { bone: model.bones.chest, offset: new Vector3(0, 0.07, 0), radius: 0.135 },
      { bone: model.bones.hips, offset: new Vector3(0, -0.02, 0), radius: 0.125 },
    ].map((c) => ({ ...c, sphere: { center: new Vector3(), radius: c.radius } as Collider })),
    [model],
  );
  const spheres = useMemo(() => colliders.map((c) => c.sphere), [colliders]);

  useEffect(() => () => model.dispose(), [model]);

  useFrame((_, rawDt) => {
    const { shot, tuning } = useMenu.getState();
    const dt = Math.min(rawDt, MAX_DT) * tuning.timeScale;
    const a = anim.current;
    a.time += dt;

    // 1. Turn the whole body towards the pose's facing.
    a.turn = damp(a.turn, poses[shot].turn, tuning.poseSpeed * 0.8, dt);
    model.body.rotation.y = MathUtils.degToRad(a.turn);

    // 2. Move each bone part of the way to its target, then add the idle on top.
    BONES.forEach((name, i) => {
      const speed = tuning.poseSpeed * (boneSpeed[name] ?? 1);
      a.base[i].slerp(targets[shot][i], dampFactor(speed, dt));
      const bone = model.bones[name];
      bone.quaternion.copy(a.base[i]);
      if (idle(name, a.time, idleEuler)) bone.quaternion.multiply(idleQuat.setFromEuler(idleEuler));
    });

    model.accent.color.lerp(accentTarget, dampFactor(8, dt));

    // 3. Physics needs the final world positions of the head and hips.
    model.body.updateMatrixWorld(true);
    for (const c of colliders) c.sphere.center.copy(c.offset).applyMatrix4(c.bone.matrixWorld);

    const spring = { stiffness: tuning.hairStiffness, gravity: 0.16, drag: tuning.hairDrag };
    for (const { anchor, chain, segments } of model.dangles) {
      anchor.getWorldPosition(anchorPos);
      anchor.getWorldQuaternion(anchorQuat);
      if (!a.hairReady || !tuning.physics) chain.reset(anchorPos, anchorQuat);
      else chain.update(anchorPos, anchorQuat, dt, spring, spheres);

      segments.forEach((mesh, i) => {
        const from = chain.points[i];
        const to = chain.points[i + 1];
        mesh.position.addVectors(from, to).multiplyScalar(0.5);
        mesh.quaternion.setFromUnitVectors(UP, segmentDir.subVectors(to, from).normalize());
      });
    }
    a.hairReady = true;
  });

  return (
    <>
      <primitive object={model.body} />
      <primitive object={model.loose} />
    </>
  );
}
