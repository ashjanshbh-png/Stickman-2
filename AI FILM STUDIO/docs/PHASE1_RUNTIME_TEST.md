# Phase 1: Isolated 3D Runtime Test

## Safe procedure

All commands below must run in a disposable test project, never in `main` or the original Stickman project.

1. Create the temporary project:

```bash
python scripts/new_film.py /tmp/ai-film-3d-test --3d
```

This step copies files but does not install Three.js.

2. Only after the user approves dependency installation:

```bash
python scripts/new_film.py /tmp/ai-film-3d-test --3d --install-three
```

Use a working Node/npm environment. Pinning remains `three@0.169.0`.

3. Verify the install:

```bash
cd /tmp/ai-film-3d-test
npm ls three
python ../scripts/doctor.py --install-deps --install-chromium
```

4. Render and assemble:

```bash
python scripts/build.py /tmp/ai-film-3d-test --out ai-film-3d-test.mp4
```

## Acceptance criteria

- The HTML scene reaches `window.READY`.
- Chromium reports no WebGL or module-loading error.
- Every expected frame is encoded.
- The MP4 exists and can be decoded by FFprobe/FFmpeg.
- The MP4 has 1920x1080 resolution and approximately 9 seconds.
- A contact sheet and representative frames are visually inspected.
- Any visual, temporal, or audio defect is listed as an issue, not hidden by a passing static check.

## No success claim

A successful npm install or passing Python syntax check is insufficient. This phase remains incomplete until the MP4 exists and has been visually inspected.
