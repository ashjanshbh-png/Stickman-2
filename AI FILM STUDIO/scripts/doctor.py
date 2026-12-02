#!/usr/bin/env python3
"""Dependency and Chromium availability check.

This script is intentionally non-mutating by default.  Pass explicit flags to
allow it to install missing Python packages or Playwright Chromium.
"""
import argparse
import importlib.util
import shutil
import subprocess
import sys


def pip(*pkgs):
    for extra in ([], ["--user"], ["--break-system-packages"]):
        r = subprocess.run(
            [sys.executable, "-m", "pip", "install", "-q", *extra, *pkgs],
            capture_output=True,
            text=True,
        )
        if r.returncode == 0:
            return True
    print(r.stderr[-400:], file=sys.stderr)
    return False


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--install-deps", action="store_true", help="Install missing Python dependencies")
    parser.add_argument("--install-chromium", action="store_true", help="Install Playwright Chromium")
    args = parser.parse_args()

    need = {"numpy": "numpy", "scipy": "scipy", "PIL": "pillow", "playwright": "playwright"}
    missing = [package for module, package in need.items() if importlib.util.find_spec(module) is None]
    if not shutil.which("ffmpeg") and importlib.util.find_spec("imageio_ffmpeg") is None:
        missing.append("imageio-ffmpeg")

    if missing:
        if not args.install_deps:
            sys.exit("Missing dependencies: " + ", ".join(missing) + ". Re-run with --install-deps only after approval.")
        print("Installing approved Python dependencies:", *missing)
        if not pip(*missing):
            sys.exit("Could not install: " + " ".join(missing))

    try:
        from playwright.sync_api import sync_playwright
        with sync_playwright() as p:
            b = p.chromium.launch()
            b.close()
    except Exception:
        if not args.install_chromium:
            sys.exit("Chromium unavailable. Re-run with --install-chromium only after approval.")
        print("Installing approved Playwright Chromium")
        r = subprocess.run([sys.executable, "-m", "playwright", "install", "chromium"])
        if r.returncode != 0:
            sys.exit("Chromium installation failed")

    print("ready")


if __name__ == "__main__":
    main()
