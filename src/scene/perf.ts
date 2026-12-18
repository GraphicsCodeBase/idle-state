import { addAfterEffect, addEffect } from "@react-three/fiber";
import { TABS, useMenu } from "../state/menuState.ts";

/** Records how long frames take. Kept outside React so measuring stays cheap. */
const SIZE = 600;
const frameMs = new Float32Array(SIZE);
const workMs = new Float32Array(SIZE);
let count = 0;
let frameStart = 0;
let lastWork = 0;

export const gpu = { calls: 0, triangles: 0 };

export function startPerf(): () => void {
  const stopBefore = addEffect(() => {
    const now = performance.now();
    const gap = now - frameStart;
    // Gaps over a quarter second mean the tab was hidden, not that a frame was slow.
    if (frameStart && gap < 250) {
      frameMs[count % SIZE] = gap;
      workMs[count % SIZE] = lastWork;
      count++;
    }
    frameStart = now;
  });
  const stopAfter = addAfterEffect(() => {
    lastWork = performance.now() - frameStart;
  });
  return () => {
    stopBefore();
    stopAfter();
  };
}

export function resetPerf(): void {
  count = 0;
  frameStart = 0;
}

export interface PerfSummary {
  frames: number;
  fps: number;
  /** Average fps of the slowest 1% of frames: the stutters you actually notice. */
  low1: number;
  worstMs: number;
  /** JavaScript time per frame: our maths plus sending draw calls. */
  workMs: number;
  calls: number;
  triangles: number;
}

export function summary(): PerfSummary {
  const n = Math.min(count, SIZE);
  if (!n) return { frames: 0, fps: 0, low1: 0, worstMs: 0, workMs: 0, ...gpu };
  const mean = (a: Float32Array) => a.reduce((s, v) => s + v, 0) / a.length;
  const slowestFirst = frameMs.slice(0, n).sort().reverse();
  return {
    frames: n,
    fps: 1000 / mean(slowestFirst),
    low1: 1000 / mean(slowestFirst.slice(0, Math.max(1, Math.round(n / 100)))),
    worstMs: slowestFirst[0],
    workMs: mean(workMs.slice(0, n)),
    ...gpu,
  };
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** The worst case on purpose: keep switching tabs so poses, camera and hair never rest. */
export async function runBenchmark(): Promise<PerfSummary> {
  const { go } = useMenu.getState();
  go("stats");
  await wait(1200);
  resetPerf();
  for (let i = 1; i <= 8; i++) {
    go(TABS[i % TABS.length]);
    await wait(600);
  }
  return summary();
}
