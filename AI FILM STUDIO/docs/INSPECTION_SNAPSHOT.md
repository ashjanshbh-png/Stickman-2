# Inspection Snapshot

- Inspected repository: `ashjanshbh-png/Stickman-2`
- Inspected branch: `main`
- Inspected commit: `d5f87f01ddcd4df760b7099489d45416d3c76ae1`
- Experimental branch: `ai-film-studio-audit`
- Safety commit: `e23d65ac1a963581377fca6439bf68032d7a3152`
- Original branch status: no direct modifications made by this inspection

## Source observations

- The project contains 2D and 3D JavaScript engines.
- The 3D engine uses Three.js 0.169.0 and procedural geometry.
- Rendering and assembly are implemented around Playwright and FFmpeg.
- The planning system has deterministic unit tests and explicit approval metadata.
- No verified Blender or Remotion integration exists.
- No verified local or external character-generation pipeline exists.
- Provider support is catalog/manual-handoff only.

## Safety observations

- Dependency installation is now opt-in for the experimental scripts.
- `main` remains available as a rollback branch.
- The next runtime stage requires a separate temporary directory.
- No API key, paid provider job, upload, or external generation was run.
