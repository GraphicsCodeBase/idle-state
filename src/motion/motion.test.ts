import assert from "node:assert/strict";
import { test } from "node:test";
import { Quaternion, Vector3 } from "three";
import { damp } from "./damp.ts";
import { SpringChain } from "./spring.ts";

const settings = { stiffness: 0.12, gravity: 0.25, drag: 0.08 };
const upright = new Quaternion();

test("damp lands in the same place at 30, 60 and 144 fps", () => {
  const after = (fps: number) => {
    let v = 0;
    for (let i = 0; i < fps; i++) v = damp(v, 10, 4, 1 / fps);
    return v;
  };
  assert.ok(Math.abs(after(30) - after(60)) < 1e-9);
  assert.ok(Math.abs(after(60) - after(144)) < 1e-9);
});

test("damp never overshoots, even on a huge frame", () => {
  const v = damp(0, 10, 8, 5);
  assert.ok(v > 9.9 && v <= 10);
});

test("spring segments keep their length while the anchor is thrown around", () => {
  const chain = new SpringChain(7, 0.07, new Vector3(0, -1, 0));
  const anchor = new Vector3();
  chain.reset(anchor, upright);
  for (let i = 0; i < 600; i++) {
    anchor.set(Math.sin(i * 0.4), Math.cos(i * 0.3), 0);
    chain.update(anchor, upright, i % 50 === 0 ? 2 : 1 / 60, settings, []);
  }
  for (let i = 1; i < chain.points.length; i++) {
    const length = chain.points[i].distanceTo(chain.points[i - 1]);
    // The root follows the anchor between steps, so only it may differ slightly.
    if (i > 1) assert.ok(Math.abs(length - 0.07) < 1e-6, `segment ${i}: ${length}`);
    assert.ok(Number.isFinite(length));
  }
});

test("spring settles and stays outside a collider", () => {
  const chain = new SpringChain(6, 0.08, new Vector3(0, -0.5, -1));
  const collider = { center: new Vector3(0, -0.25, 0), radius: 0.15 };
  const anchor = new Vector3(0, 0, -0.05);
  chain.reset(anchor, upright);
  for (let i = 0; i < 1200; i++) chain.update(anchor, upright, 1 / 60, settings, [collider]);
  const before = chain.points.map((p) => p.clone());
  for (let i = 0; i < 60; i++) chain.update(anchor, upright, 1 / 60, settings, [collider]);
  chain.points.forEach((p, i) => {
    assert.ok(p.distanceTo(before[i]) < 1e-3, `point ${i} still moving`);
    if (i > 0) assert.ok(p.distanceTo(collider.center) > collider.radius - 0.02);
  });
});
