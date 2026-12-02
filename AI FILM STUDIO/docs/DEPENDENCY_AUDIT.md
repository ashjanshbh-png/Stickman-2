# Dependency and License Audit

## Runtime dependencies

| Dependency | Declared version | License to verify | Purpose | Cost |
|---|---:|---|---|---|
| Python | System-dependent | PSF License | Orchestration/build scripts | Free |
| NumPy | >=1.24 | BSD-3-Clause | Frame/audio analysis | Free |
| SciPy | >=1.10 | BSD-3-Clause | Scientific processing | Free |
| Pillow | >=10 | HPND-style/PIL-compatible | Image processing | Free |
| Playwright Python | >=1.40 | Apache-2.0 | Browser rendering | Free |
| imageio-ffmpeg | >=0.4.9 | Project/binary license depends on bundled FFmpeg | FFmpeg binary fallback | Free fallback, verify binaries |
| FFmpeg | System or package fallback | GPL/LGPL build-dependent | Assembly/transcoding | Cost depends on build/distribution |
| Chromium | Playwright-managed | BSD/other Chromium licenses | Web rendering | Free |
| Node.js/npm | System-dependent | MIT/npm terms vary | Three.js package management | Free |
| Three.js | 0.169.0 | MIT | 3D rendering | Free |

## Repository and assets

- Repository license: MIT.
- Kenney SFX: recorded in `sfx/CREDITS.txt` as CC0 1.0.
- No active audio assets are listed in `assets/library.json`.
- The repository may contain provider output or external media not accompanied by individual provenance records; verify before redistribution.
- MIT does not cover external providers, APIs, generated-media terms, or bundled third-party assets.

## External provider status

The provider registry is presently manual-handoff only. It does not verify balances or execute undocumented browser automation. API/website costs vary and must be checked independently before use.

No provider is approved here. No API key or paid submission is recommended in this audit.
