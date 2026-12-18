# idle-state

An animated 3D character menu for the web, with smooth camera moves, pose blending and
real-time hair physics. Built with React, Three.js and GSAP, with the help of AI.

**Live:** https://graphicscodebase.github.io/idle-state/

The first version is a study of Zenless Zone Zero's agent menu. It is unofficial and not
affiliated with HoYoverse. Everything on screen is placeholder art made in code, and no
game assets are used.

## Run it

```powershell
npm install
npm run dev
```

Open http://localhost:5173.

| Control | Action |
|---|---|
| Click a portrait | Choose an agent |
| `1` `2` `3` | Base Stats, Skills, Equipment |
| `Esc` | Back to agent select |
| `` ` `` (above Tab) | Debug panel |

## The big picture

```
click or key press
      |
 menuState.ts          "which agent, which screen?"
      |
      +--> CameraRig    glides to that screen's camera shot
      +--> Character    turns, blends to that screen's pose, hair follows
      +--> Wipe         plays when entering or leaving the detail view
      +--> Panels       show that screen's information
```

Nothing talks to anything else directly. Each part only watches the state.

There are two kinds of animation:

- **Frame by frame** (camera, pose, hair): recalculated about 60 times a second, and can change direction at any moment.
- **Timeline** (wipe, panel entrance): a fixed recipe that plays from start to end.

## What each file does

Read them in this order.

| File | Job |
|---|---|
| `src/state/menuState.ts` | The single source of truth: agent, screen, debug values |
| `src/state/agents.ts` | Placeholder characters and their stats |
| `src/motion/damp.ts` | Smooth movement in one formula |
| `src/scene/shots.ts` | Camera position for each screen. **Edit this to reframe.** |
| `src/scene/CameraRig.tsx` | Moves the camera towards the active shot |
| `src/scene/poses.ts` | Joint angles for each screen. **Edit this to repose.** |
| `src/scene/Character.tsx` | Each frame: turn, blend pose, add idle, run hair |
| `src/motion/spring.ts` | Hair and strap physics |
| `src/scene/mannequin.ts` | Builds the grey stand-in |
| `src/scene/Stage3D.tsx` | Lights and the 3D canvas |
| `src/scene/perf.ts` | Measures frame times and runs the benchmark |
| `src/ui/Wipe.tsx` | The blue chevron transition |
| `src/ui/Backdrop.tsx` | Giant lettering and scrolling strips |
| `src/ui/AgentSelect.tsx`, `DetailView.tsx`, `panels/` | The flat menu graphics |
| `src/ui/DebugPanel.tsx`, `ErrorBoundary.tsx` | Tools for when things go wrong |
| `src/motion/motion.test.ts` | Proves the maths. Run with `npm test` |

## The maths

**1. Damping** (`damp.ts`). Each frame, cover part of the distance that is left:

```
current += (target - current) * (1 - e^(-speed * dt))
```

`dt` is the time since the last frame. Including it means a 60 Hz and a 144 Hz screen
finish at the same moment. One of the tests checks exactly that.

**2. Vectors** (`CameraRig.tsx`). A camera is a position plus a point to look at. Aiming
to the character's side pushes them to the left of the screen.

**3. Quaternions** (`Character.tsx`). Rotations are stored as four numbers because
blending plain x/y/z angles can wobble or flip. `slerp` takes the shortest smooth
path between two rotations.

**4. Overlap** (`boneSpeed` in `poses.ts`). Hips arrive first, the head and hands last.
Set every value to 1 to see how robotic it looks without this.

**5. Layering** (`Character.tsx`). Final rotation = pose x idle. The idle is a few slow
sine waves, so the body never freezes.

**6. Verlet springs** (`spring.ts`). A hair point's speed is "where I am minus where I
was". Add stiffness and gravity, restore the segment length, push out of the body. It
runs in fixed 1/120 s steps so it behaves the same at any frame rate.

### Try this

1. Open the debug panel, set **Time** to 0.1 and switch tabs. Watch the hips lead.
2. Turn **Hair physics** off and switch tabs again.
3. Set **Pose speed** to 3 and **Camera speed** to 15. Then swap them.
4. Press `1` `2` `3` quickly. Nothing jumps, because damping starts from where things are now.

## Performance

At 60 fps each frame has **16.7 ms**. At 144 fps it has 6.9 ms.

Press **Benchmark** in the debug panel. It switches tabs non-stop for about 5 seconds.

| Reading | Meaning | Aim for |
|---|---|---|
| fps | Average frames per second | Your screen's refresh rate |
| slowest 1% | The stutters you notice | Above 50 |
| worst | Longest single frame | Under 33 ms |
| JS | Our code's time per frame, not the GPU's | Under 5 ms |
| draw calls | Separate objects sent to the GPU | Under 200 |

Keep the browser window visible while measuring, because browsers pause hidden pages.
For final numbers, run `npm run build` then `npm run preview`: the development version is slower.

What keeps it smooth:

- The frame loop never re-renders React. It reads state with `getState()`.
- It reuses the same vectors each frame, so there is little garbage to clean up.
- Scrolling strips only animate `transform`, which browsers handle cheaply.

## When something breaks

1. Press **F12** and read the **first** red error. Later ones are often knock-on effects.
2. Click the file name in the error to jump to the line.
3. Work out which layer it is:

| What you see | Look at |
|---|---|
| Red "3D character stopped working" box | `Character.tsx`, `mannequin.ts` |
| Character in the wrong place or off screen | `shots.ts` |
| Limb bent strangely | `poses.ts`, usually a wrong sign |
| Hair flying about | Raise **Hair drag**, or check collider sizes in `Character.tsx` |
| Hair pushed away from the head | The head collider is bigger than the head |
| Menu stuck and ignoring clicks | `wipeTo` never went back to `null`: `Wipe.tsx` |
| Everything moves slowly | **Time** slider is below 1 |

4. Freeze it: set **Time** to 0 to inspect a single moment.
5. Run `npm test` for the maths and `npm run build` for type errors.

## Hosting

Every push to `main` runs `.github/workflows/deploy.yml`, which tests, builds and publishes
the site to GitHub Pages. If a test or the build fails, the live site stays as it was.

## Adding the VRoid character

The mannequin uses VRM's bone names, so `poses.ts` should mostly carry over.

1. Install `@pixiv/three-vrm` and put the model at `public/character.vrm`.
2. In `Character.tsx`, replace `buildMannequin` with the loaded model and look up its
   normalised bones by name.
3. Use the VRM's own spring bones for hair in place of `spring.ts`.
4. Retune `poses.ts` and `shots.ts`, because proportions will differ.
