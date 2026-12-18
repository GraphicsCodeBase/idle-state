import { useEffect, useState } from "react";
import { type PerfSummary, runBenchmark, summary } from "../scene/perf.ts";
import { defaultTuning, type Tuning, useMenu } from "../state/menuState.ts";

const sliders: [key: keyof Omit<Tuning, "physics">, label: string, min: number, max: number, step: number][] = [
  ["cameraSpeed", "Camera speed", 1, 20, 0.5],
  ["poseSpeed", "Pose speed", 1, 20, 0.5],
  ["tilt", "Camera tilt", -15, 15, 0.5],
  ["timeScale", "Time (0 = frozen)", 0, 1, 0.05],
  ["hairStiffness", "Hair stiffness", 0, 1, 0.01],
  ["hairDrag", "Hair drag", 0, 0.4, 0.01],
];

const describe = (p: PerfSummary) =>
  `${p.fps.toFixed(0)} fps | slowest 1%: ${p.low1.toFixed(0)} fps | worst ${p.worstMs.toFixed(1)} ms\n` +
  `JS ${p.workMs.toFixed(2)} ms | ${p.calls} draw calls | ${(p.triangles / 1000).toFixed(0)}k triangles`;

/** Press ` (the key above Tab) or the button to open. */
export function DebugPanel() {
  const [open, setOpen] = useState(false);
  const [live, setLive] = useState("");
  const [result, setResult] = useState("");
  const [running, setRunning] = useState(false);
  const tuning = useMenu((s) => s.tuning);
  const tune = useMenu((s) => s.tune);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "`") setOpen((o) => !o);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    const id = setInterval(() => setLive(describe(summary())), 500);
    return () => clearInterval(id);
  }, [open]);

  const benchmark = async () => {
    setRunning(true);
    setResult(describe(await runBenchmark()));
    setRunning(false);
  };

  return (
    <aside className="debug">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>Debug</button>
      {open && (
        <div className="debug-body">
          <pre>{live || "Measuring..."}</pre>
          {sliders.map(([key, label, min, max, step]) => (
            <label key={key}>
              {label}<output>{tuning[key]}</output>
              <input type="range" min={min} max={max} step={step} value={tuning[key]}
                onChange={(e) => tune({ [key]: Number(e.target.value) })} />
            </label>
          ))}
          <label className="check">
            <input type="checkbox" checked={tuning.physics} onChange={(e) => tune({ physics: e.target.checked })} />
            Hair physics
          </label>
          <div className="debug-actions">
            <button type="button" onClick={() => tune(defaultTuning)}>Reset</button>
            <button type="button" disabled={running} onClick={benchmark}>{running ? "Running..." : "Benchmark"}</button>
          </div>
          {result && <pre className="result">{result}</pre>}
        </div>
      )}
    </aside>
  );
}
