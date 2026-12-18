import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { MathUtils, PerspectiveCamera } from "three";
import { damp, MAX_DT } from "../motion/damp.ts";
import { useMenu } from "../state/menuState.ts";
import { shots } from "./shots.ts";

/** Glides the camera towards the active shot, a little every frame. */
export function CameraRig() {
  const now = useRef({
    x: shots.select.aim[0],
    y: shots.select.aim[1],
    z: shots.select.aim[2],
    distance: shots.select.distance,
    height: shots.select.height,
    fov: shots.select.fov,
    tilt: 0,
  });

  useFrame(({ camera }, rawDt) => {
    // getState() reads without re-rendering React, which matters 60 times a second.
    const { shot, tuning } = useMenu.getState();
    const dt = Math.min(rawDt, MAX_DT) * tuning.timeScale;
    const target = shots[shot];
    const c = now.current;
    const speed = tuning.cameraSpeed;

    c.x = damp(c.x, target.aim[0], speed, dt);
    c.y = damp(c.y, target.aim[1], speed, dt);
    c.z = damp(c.z, target.aim[2], speed, dt);
    c.distance = damp(c.distance, target.distance, speed, dt);
    c.height = damp(c.height, target.height, speed, dt);
    c.fov = damp(c.fov, target.fov, speed, dt);
    c.tilt = damp(c.tilt, tuning.tilt, speed, dt);

    camera.position.set(c.x, c.y + c.height, c.z + c.distance);
    camera.lookAt(c.x, c.y, c.z);
    camera.rotateZ(MathUtils.degToRad(c.tilt));
    if (camera instanceof PerspectiveCamera && Math.abs(camera.fov - c.fov) > 1e-4) {
      camera.fov = c.fov;
      camera.updateProjectionMatrix();
    }
  });

  return null;
}
