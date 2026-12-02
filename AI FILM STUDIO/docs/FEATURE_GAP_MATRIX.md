# Feature Gap Matrix

Classification is based on repository inspection and not on end-to-end runtime evidence.

| Capability | Classification | Repository evidence | Required validation |
|---|---|---|---|
| 2D scene rendering | Implemented, not independently verified | `engine/`, `templates/film_2d.js` | Browser smoke test and MP4 audit |
| Three.js scene rendering | Implemented, runtime unverified | `engine3d/`, `templates/film_3d.js` | npm install, WebGL startup, frame rendering, MP4 decode |
| Procedural geometric characters | Partially implemented | `Person` class in `engine3d/lib3d.js` | Skeletal/character asset test; no general 3D conversion |
| Character reference identity | Partially implemented | Character library and prompt profiles | Visual comparison across scenes; stable asset IDs |
| Image-to-3D character generation | Missing | No image reconstruction or mesh pipeline | Test licensed 3D reconstruction workflow |
| Skeletal rigging | Missing | No armatures or skinning assets | Import/export rigged GLB/GLTF fixture |
| Facial animation | Partial | Blink/brow/mouth/gaze parameters | Blend-shape or armature facial test |
| Lip synchronization | Missing | No audio-to-viseme pipeline | Speech fixture with timing validation |
| Story-to-scene extraction | Partially implemented | Keyword and section parsing | Corpus tests and structured scene output |
| Scene timing | Partially implemented | Heuristic duration allocation | Human-review and timing comparison |
| Character continuity | Planned | Production metadata and prompt text | Cross-shot asset and appearance checks |
| 3D environment modeling | Partially implemented | Procedural café/street/room geometry | Production-quality environment test |
| Camera controls | Implemented for starter | Perspective camera cuts and interpolation | Determinism and contact-sheet review |
| Cinematic lighting | Partial | Stylized materials and painted effects | Real Light/PBR/Blender test |
| Walking and pose animation | Implemented for starter | Procedural gait and IK helpers | Visual continuity and foot-slip checks |
| Door/cup/rain movement | Implemented for starter | Starter template and world helpers | Frame/MP4 verification |
| Audio mixing | Partially implemented | `audio_mix.py` and SFX directory | Loudness, missing-track, and mux tests |
| Dialogue / TTS | Missing | Provider/manual assets only | Rights-aware local TTS integration |
| Music generation | Missing | Policy/config fields only | Licensed asset or approved provider test |
| Subtitles | Partial | Export burn-in support | SRT/VTT timing and encoding test |
| Blender integration | Missing | No Blender scripts or bridges | Blender asset/render test |
| Remotion integration | Missing | No React/Remotion package | Composition smoke test |
| Claude orchestration | Missing | Planning script without agent integration | Tool calls, approval gates, replay tests |
| External provider execution | Not implemented by design | Manual handoff catalog | Official API verification and explicit approvals |
| Frame assembly | Implemented, runtime unverified | Playwright plus FFmpeg pipeline | Real rendered MP4 |
| Frame audit | Implemented, runtime unverified | `scripts/audit.py` | Feed with a valid MP4 |
| Output export profiles | Implemented, runtime unverified | `scripts/export.py` | Codec, size, and subtitle tests |
| Approval/cost safety | Partially implemented | JSON policy and prompt approval gates | Negative tests for upload/install/payment |

## Immediate conclusion

The repository is a useful local-first 2D/3D starter and planning framework. It is not yet a complete standalone AI 3D animation studio. The minimum proof of 3D usability is a successful WebGL render followed by a decoded and visually inspected MP4.
