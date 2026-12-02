# Target Architecture Recommendation

```text
User story/reference images
            |
            v
Claude production-planning layer
  - parse story and create beats
  - propose characters and continuity locks
  - create scene/shot plan
  - produce reviewable prompts
            |
            v
Typed project manifest + approval gate
            |
     +------+------+
     |             |
     v             v
Blender         Asset/model libraries
  - modeling      - original or licensed 3D assets
  - rigging       - environments
  - animation     - textures/audio provenance
  - lighting
  - offline render
     |
     v
Rendered 3D shots (EXR/PNG)
     |
     v
Remotion or local FFmpeg composition
  - timeline/editing
  - titles/subtitles
  - audio mix
  - delivery profiles
     |
     v
FFmpeg final MP4
```

## Tool responsibilities

- **Claude:** story analysis, structured production plans, continuity checks, review summaries, code assistance, and orchestration. It should not be claimed to provide a 3D renderer or guarantee visual continuity.
- **Blender:** authoritative 3D modeling, rigging, animation, lighting, rendering, and simulation. Recommended for the production core.
- **Remotion:** 2D composition, editorial UI, motion graphics, title cards, subtitles, and timeline assembly. It is not a 3D animation engine substitute.
- **FFmpeg:** frame conversion, codec handling, muxing, loudness checks, and exports.
- **Three.js:** useful for fast WebGL previews and browser-based procedural scenes, but not the primary source of complex film assets unless the project remains deliberately lightweight.
- **External AI providers:** optional image/video assistance only, governed by explicit approval, cost estimates, upload consent, and provenance checks.
