# Full Architecture Audit

## Repository classification snapshot

| Area | Status | Evidence |
|---|---|---|
| 2D scene engine | Implemented but not independently verified | `engine/` and `templates/film_2d.js` |
| 3D starter scene | Implemented but runtime unverified | `engine3d/`, `templates/film_3d.js` |
| Three.js rigged geometric characters | Partially implemented | `lib3d.js` defines procedural capsule/sphere geometry and pose logic |
| Real skeletal asset rigging | Missing | No `.blend`, `.glb`, `.gltf`, armature, or skinning workflow found |
| Facial animation / lip sync | Partial | Procedural blink, brow, mouth, and gaze parameters exist; no audio-driven lip sync |
| Story parsing | Implemented but limited | Keyword/style rules and section extraction in `cinematic_director.py` |
| Scene generation from arbitrary stories | Partial | Produces heuristic production plans and prompts; no generative 3D scene construction |
| Character reference sheets | Partial | Text profiles and reference IDs exist; no image-to-3D conversion |
| Character identity continuity | Planned only | Prompt/metadata mechanisms exist; no 3D asset identity manager |
| Camera system | Implemented in starter 3D template | PerspectiveCamera cuts and animated camera positions |
| Lighting system | Partial | Stylized materials and painted light effects; no real light rig/renderer pipeline |
| Environment modeling | Partial | Procedural café/street/room primitives and painted 2D textures |
| Animation | Partial | Procedural walking, poses, cup movement, and door movement |
| Audio plan / mixing | Partial | `audio_mix.py`, sound assets, and production JSON exist |
| Subtitles | Implemented for data/FFmpeg workflow but assets not populated | Export supports subtitle burn-in |
| MP4 assembly | Implemented, runtime unverified | Playwright + FFmpeg frame pipeline |
| Frame audit | Implemented, runtime unverified | `scripts/audit.py` |
| Approval and cost gates | Implemented for planning/handoff | `cinematic_director.py`, production JSON, provider catalog |
| Blender integration | Missing | No Blender bridge or `.blend` pipeline |
| Remotion integration | Missing | No React/Remotion composition package |
| Claude orchestration | Missing | No conversational agent or tool orchestration integrated |
| External provider execution | Missing by policy | Manual handoff and catalog only |

## Critical risks

1. The 3D engine is procedural and stickman-like; it is not a general character-generation or rigging pipeline.
2. `new_film.py` previously installed npm dependencies automatically. That behavior has now been gated behind `--install-three`.
3. `doctor.py` previously installed Python packages and Chromium automatically. That behavior has now been gated behind explicit flags.
4. The project license is MIT only for repository code. It does not license external providers or third-party media.
5. Kenney OGG assets are recorded as CC0; additional assets must have their licenses verified before use.

## Recommended classification

- **Implemented and verified:** Cinematic-director unit tests for parsing and style selection, provided tests pass in a suitable Python environment. No full end-to-end repository test is claimed.
- **Implemented but not tested:** 3D frame rendering and MP4 assembly.
- **Partially implemented:** Characters, environments, animation, lighting, audio, scene planning.
- **Missing:** Blender bridge, Remotion integration, image-to-3D, skeletal rigging, lip sync, agent orchestration.
- **Requires external software/hardware:** Blender 4.x, a WebGL-capable browser, FFmpeg, GPU acceleration for production rendering.
