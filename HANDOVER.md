# Handover

Where the project stands, what was decided and what comes next. The [README](README.md)
explains how the code works; this file explains **where we are**.

**Last updated:** 18 December 2026

> This repo is public. Keep passwords, keys, email addresses and private notes out of this file.

## Start here on a new computer or session

You need Git and Node.js 24.

```powershell
git clone https://github.com/GraphicsCodeBase/idle-state.git
cd idle-state
npm install
npm run dev
```

Already cloned? Run `git pull` first, then `npm install`.

To bring a new Claude session up to speed, open it in this folder and say:

> Read HANDOVER.md and README.md, then tell me where we are and what's next.

## The goal

A weekend project: an animated, game-style character menu on the web. It should show what
can be built by combining AI with coding knowledge.

1. A main menu screen on the web
2. An animated, anime-style female character with clothes and accessories
3. A different pose and camera angle for each menu screen
4. An original character design, with a moodboard and stylised hair and clothes

**Target:** finished before Sunday 20 December 2026.

**Learning matters as much as the result.** Code can be written by AI, but the owner wants
to be able to read it and understand what each file does, the maths behind the animation,
the tech stack, performance and debugging. Explain changes in plain language.

## Status

| Part | State |
|---|---|
| Agent select, wipe, three tabs | Done |
| Camera shot and pose per screen | Done, poses are hand-set and a bit stiff |
| Hair and strap physics | Done |
| Debug panel and benchmark | Done |
| Hosting | Done: https://graphicscodebase.github.io/idle-state/ |
| Own visual style | **Not started, direction not chosen** |
| Real character | **Not started, grey mannequin is standing in** |
| Sound, phone layout | Not started |

## Decisions so far

| Decision | Why |
|---|---|
| Began as a study of Zenless Zone Zero's agent menu | A clear target for learning the motion |
| **Restyle away from ZZZ** | Stronger as a portfolio piece and safer to publish |
| No game assets | They belong to HoYoverse |
| Character made in **VRoid Studio**, exported as VRM | Comes with a skeleton and hair physics |
| AI tools for concept art, textures and small props only | Fully AI-made models usually need cleanup before they animate well |
| Grey mannequin first | Proves the motion before the art exists. Its bones use VRM names |
| GitHub Pages | Free, and publishes on every push to `main` |

## Next steps

**Owner**

- [ ] Choose a style direction (options below)
- [ ] Collect 10-15 moodboard images and pick one main accent colour
- [ ] Export a rough VRM from VRoid Studio early, even if unfinished

**Code**

- [ ] Restyle the menu. Still ZZZ-like: yellow-lime highlight, slanted portrait grid,
      chevron wipe, A-F skill capsules, six-disc wheel, film strips, round badge
- [ ] Load the VRM character (steps are at the end of the README)
- [ ] Replace the hand-set poses with proper animation clips
- [ ] Run the benchmark again and compare it with the baseline below
- [ ] Update the GitHub Actions versions, which warn about an old Node version
- [ ] Reword the README intro once the restyle is done

## Open question

Which style?

1. **Clean sci-fi:** light background, thin lines, lots of space, one bright accent
2. **Ink and paper:** brush textures, off-white and black, red accent, ink-splash wipe.
   Claude's suggestion: furthest from ZZZ, and suits the outlined, flat-shaded character
3. **Retro arcade:** deep purple, neon glow, scanlines, chunky pixel details

## Performance baseline

Live site on the owner's Windows PC, 1280x720, grey mannequin, 18 December 2026:

| Average | Slowest 1% | Worst frame | JS per frame | Draw calls | Triangles |
|---|---|---|---|---|---|
| 179 fps | 129 fps | 16.7 ms | 0.63 ms | 100 | 56k |

Not yet tested on phones or slower laptops.

## Good to know

- Pushing to `main` publishes to the live site. If a test or the build fails, the live
  site stays as it was.
- Benchmark only with the page visible. Browsers pause hidden pages, so the numbers are wrong.
- Before adding hair, clothes or textures made by someone else, check their licence.
  Anyone can download files from a public repo.

## Session log

Newest first. Add a few lines at the end of each session.

### 18 December 2026

- Studied the reference video (0:52-1:26) and broke the menu into components.
- Built the menu with a grey mannequin, motion tests, debug panel and README.
- Named the project `idle-state`, created the repo and set up GitHub Pages.
- Checked the live site and recorded the performance baseline.

## Keeping this up to date

At the end of a session, update **Status**, **Next steps** and **Session log**, then commit
and push. Or ask Claude: "Update HANDOVER.md with what we did, then commit and push."
