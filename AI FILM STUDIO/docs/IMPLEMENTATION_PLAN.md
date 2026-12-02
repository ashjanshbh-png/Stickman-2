# Staged Implementation Plan

## Stage 0 — Safety and rollback

- Create all work on `ai-film-studio-audit`.
- Require explicit flags for npm/Python/Chromium installation.
- Keep `main` as the original fallback branch.

## Stage 1 — Verified runtime

- Create a temporary project outside the repository.
- Approve and pin Three.js 0.169.0.
- Verify WebGL in Chromium.
- Render the nine-second starter scene.
- Encode and visually inspect a real MP4/contact sheet.
- Fix scene-loading and frame-pipeline defects before feature expansion.

## Stage 2 — Data model

Add explicit project schemas for:

- `Story`, `Beat`, `Scene`, `Shot`, `Character`, `Reference`, `Environment`, `Rig`, `Animation`, `Camera`, `Light`, `AudioTrack`, `Subtitle`, `Approval`, `RenderJob`.

## Stage 3 — 3D asset pipeline

- Integrate Blender as the authoritative modeling, rigging, animation, and offline render stage.
- Add GLB/GLTF import/export with stable object and bone names.
- Establish a character identity manifest and visual consistency checks.
- Add lip-sync and facial blend-shape support only after a validated model format exists.

## Stage 4 — Production orchestration

- Add typed agent tools for story analysis, scene breakdown, asset inventory, plan approval, Blender jobs, and final assembly.
- Use Claude only for planning, prompts, review summaries, and code assistance; do not imply autonomous execution or paid generation.
- Preserve an approval checkpoint for plans, assets, uploads, costs, and final output.

## Stage 5 — Composition and export

- Keep Blender as the 3D scene/animation authority.
- Use Remotion for UI, titles, subtitles, composited overlays, and edit timeline assembly where suitable.
- Use FFmpeg for transcoding, muxing, and delivery profiles.
- Do not treat Remotion as a replacement for Blender's 3D engine.

## Stage 6 — Prototype

The first genuine prototype must include:

- One original 3D character
- One 3D environment
- One camera setup
- A real skeletal or procedural character animation
- Real lighting
- Integrated licensed audio
- A decoded, visually inspected MP4

## Stage 7 — Regression and release

- Unit tests for schemas and plan parsing
- Browser/WebGL smoke tests
- Frame determinism test
- Audio normalization and codec checks
- Visual contact-sheet review
- License/provenance report
- Rollback and release tags
