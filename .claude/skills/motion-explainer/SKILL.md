---
name: motion-explainer
description: Make a 2D motion-graphics explainer video (corporate explainer style, like the "What A Story" showreel) as an MP4 with Remotion. Draw-on node networks, neumorphic dials, kinetic typography, logo reveals, bokeh backdrops, orbits, glass dashboards, flat-vector characters and camera push-through transitions. Use when the user asks for an explainer, promo, brand, motion-graphics or animated infographic video on any topic, in any language.
---

# Motion Explainer: 2D motion-graphics videos

The output is an MP4, 1920x1080 at 30 fps, built from the component library in `template/src/lib/motion.tsx`.
`template/src/demo/PyramidsMotion.tsx` is a complete worked example of about 33 seconds. Read it first: it is the pattern to copy.

## The style in one paragraph
Soft, clean 2D motion graphics. Shapes are rounded with soft long shadows (neumorphic). Lines draw themselves on and connect nodes like a circuit. Every element arrives with a springy overshoot "pop" and is staggered, never all at once. The camera never stops: it slowly pushes in, pans and pulls out with a strong ease-in-out. Scenes hand over with a push-through: the old scene scales up, blurs and fades while the new one scales up from 0.88 and comes into focus. Text is short, bold, uppercase and condensed (Oswald), and letters rise out of a mask one by one. Backgrounds are never flat: radial gradients, drifting bokeh, corner glows or a faint grid. Depth comes from a blurred foreground element.

## Workflow
1. **Brief.** Get the topic, audience, language, length (default 30–60 s) and brand colours or logo if any. Write a beat sheet of 5–8 scenes, each 4–8 s, with one idea and at most about 6 words of on-screen headline per scene.
2. **Pick a theme per scene** from `THEMES`:
   - `light` for logo reveals and the intro and outro
   - `teal` for dark neumorphic data, networks and dials
   - `azure` for bright people and story scenes

   You can mix them. For brand colours, add a new `Theme` object. A theme can also set:
   - `font`, the brand font for labels, titles and captions
   - `dial`, the face, knob and tick colours

   If a brand skill is installed (for example `hilti-brand`), load it first and follow its colour, type, copy and claim rules. `hilti-fleet-video/src/HiltiFleet.tsx` is a worked brand example with red hero diagonal strip, stacked red text boxes, two-tone headline and red CTA button.
3. **Map each beat to a scene recipe** from the table below.
4. **Set up the project**, copying the template without its `node_modules`:
   ```bash
   mkdir -p <project-dir> && (cd .claude/skills/motion-explainer/template && tar --exclude=node_modules -cf - .) | tar -xf - -C <project-dir>
   cd <project-dir> && npm install --no-audit --no-fund
   ```
5. **Write `src/<Name>.tsx`** using the demo's shape:
   - a `SCENES` array of `{C, dur}`
   - each scene wrapped in `<SceneShell dur>` with a `<Backdrop>`
   - sequences overlapped by `TRANSITION` frames

   Register it in `src/Root.tsx`. Then run `npx tsc --noEmit -p .`.
6. **Preview stills before the full render.** Use the frame in the middle of each scene:
   ```bash
   B=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/*/ | head -1)chrome-headless-shell
   npx remotion still src/index.ts <CompId> /tmp/f.png --frame=<n> --scale=0.5 --browser-executable=$B
   ```
   Tile them with `ffmpeg ... xstack` and look at them. Check for:
   - text overlapping lines or other elements
   - anything off-frame
   - empty-looking frames

   Fix and re-check.
7. **Render:**
   ```bash
   npx remotion render src/index.ts <CompId> out/<name>.mp4 --browser-executable=$B --concurrency=4
   ```
   Outside the cloud container, drop `--browser-executable`.
8. **Deliver** the MP4 and say in one line what each scene shows.

## Scene recipes (component → use)
| Beat | Build it with |
|---|---|
| Brand or title open | `LogoReveal` (arc sweeps into a ring, icon pops, title letters rise, subtitle wipes) on `light` + `glows` |
| Process, timeline, evolution, "how it connects" | `NodeNetwork` (nodes with `at` frame, edges with `at` and `elbow`), inside a wide `Camera` that pans across the keys |
| 3 key numbers or pillars | `Dial` x3 on an `HLine`. Start with the camera zoomed into the middle dial (`rings`), then zoom out. Add a `CountUp` and a `KineticText` label under each |
| Community, partners, people | `GlowOrb` + `Orbit` of `Avatar`s on `azure` + `bokeh`, plus a blurred `FlatPerson` in the foreground for depth |
| Partnership between two parties | `InfinityLoop` with a `Badge` or logo on each side |
| Data or results | `GlassPanel` + `BarChart`, a `FlatPerson` pointing (`pointing` 0→1), and floating `Chip`s for the key values |
| Statement or ending | `KineticText` large, small line above, `light` background |
| Narration line | `Caption` (wipe-in bottom text) |
| Jobsite people | `FlatPerson` with `helmet` and `vest` (always use PPE in construction scenes) |
| Light-background dashboard | `GlassPanel` with `solid={{bg, border, ink}}` |

## Timing rules (what makes it feel professional)
- **Stagger everything.** Children 4–15 frames apart, letters about 1.5 frames apart.
- **Hold readable text** for at least 1.5 s after it lands. A headline needs about 0.4 s per word.
- **Keep the camera always moving**, using at least two `Camera` keys per scene. Zoom ranges 0.8–1.9 work well.
- **Easing.** Use `EASE.out` for arrivals, `EASE.inOut` for camera and line draws, and `usePop` (spring) for objects. Never use linear easing, except for constant spin and drift.
- **Keep scenes to 120–240 frames.** Total length is the sum of the durations minus `TRANSITION` × (scenes − 1).
- **Limit the palette** to one accent colour per scene. Keep text the theme's `ink` or `inkSoft`.

## Audio
- Put music in `public/` and add `<Audio src={staticFile("music.mp3")} volume={0.7}/>` in the root component. The template includes a soft ambient bed.
- For voice-over, use a recorded or generated file the same way, and time scene `dur` to the voice-over lines.
- Ask the user for licensed music. Never download copyrighted tracks.

## Extending
- **New icons:** add 24×24 stroke paths to `ICONS` in `motion.tsx`.
- **Brand logo:** put an SVG or PNG in `public/` and render it with `<Img src={staticFile(...)}>` inside a `Badge` (as children) or in place of the `LogoReveal` icon.
- **Portrait (9:16) for Reels or TikTok:** set the Composition to 1080×1920. Most components take absolute x/y, so lay out for the taller stage. `Backdrop`, `Camera` and `SceneShell` assume a 1920×1080 stage, so give them a wrapper `div` sized to the new stage or adjust the constants.

## Don'ts
- Don't copy a real company's logo, brand or characters unless the user owns them or supplied them.
- Don't put paragraphs on screen. Long text goes in captions or the voice-over.
- Don't let lines run through labels. Labels have a backing pill, but check the stills anyway.
