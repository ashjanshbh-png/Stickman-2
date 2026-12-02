#!/usr/bin/env python3
"""Create a film folder from the engine. usage: new_film.py <folder> [--3d] [--install-three]"""
import argparse
import shutil
import subprocess
from pathlib import Path
from common import SKILL


a = argparse.ArgumentParser()
a.add_argument("folder")
a.add_argument("--3d", dest="three", action="store_true")
a.add_argument("--install-three", action="store_true", help="Explicitly install Three.js in the temporary film folder")
o = a.parse_args()
d = Path(o.folder)
if d.exists() and any(d.iterdir()):
    raise SystemExit(f"{d} is not empty")
d.mkdir(parents=True, exist_ok=True)
if o.three:
    shutil.copytree(SKILL / "engine", d, dirs_exist_ok=True)
    for f in (SKILL / "engine3d").iterdir():
        shutil.copy(f, d)
    shutil.copy(SKILL / "templates" / "film_3d.js", d / "film.js")
    npm = shutil.which("npm")
    if not npm:
        raise SystemExit("3D needs Node and npm. Install Node only after approval.")
    if not o.install_three:
        raise SystemExit("Three.js not installed. Re-run with --install-three only after approval.")
    subprocess.run([npm, "i", "three@0.169.0", "--silent"], cwd=d, check=True)
else:
    shutil.copytree(SKILL / "engine", d, dirs_exist_ok=True)
    shutil.copy(SKILL / "templates" / "film_2d.js", d / "film.js")
shutil.copy(SKILL / "templates" / "audio_mix.py", d / "audio_mix.py")
shutil.copy(SKILL / "templates" / "production.json", d / "production.json")
print("film folder ready:", d.resolve())
