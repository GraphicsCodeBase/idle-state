import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect } from "react";
import { useAgent } from "../state/menuState.ts";
import { CameraRig } from "./CameraRig.tsx";
import { Character } from "./Character.tsx";
import { gpu, startPerf } from "./perf.ts";

function PerfProbe() {
  useEffect(() => startPerf(), []);
  useFrame(({ gl }) => {
    gpu.calls = gl.info.render.calls;
    gpu.triangles = gl.info.render.triangles;
  });
  return null;
}

/** The transparent 3D layer between the backdrop and the menu graphics. */
export function Stage3D() {
  const agent = useAgent();
  return (
    <div className="stage3d" aria-hidden="true">
      {/* dpr is capped at 2: sharper costs a lot more pixels for little visible gain. */}
      <Canvas dpr={[1, 2]} flat camera={{ fov: 26, near: 0.1, far: 20 }}>
        <ambientLight intensity={0.9} />
        <directionalLight position={[-2, 3, 4]} intensity={2} />
        <directionalLight position={[3, 2, -3]} intensity={2.4} color={agent.accent} />
        <CameraRig />
        <Character />
        <PerfProbe />
      </Canvas>
    </div>
  );
}
