"""Authenticated MCP bridge for a GitHub Codespace.

Inspection tools plus explicit, path-scoped file changes and dependency installation.
There is no arbitrary shell, delete, git commit, or git push tool.
"""
from __future__ import annotations

import hashlib
import os
import subprocess
from pathlib import Path
from typing import Annotated

from mcp.server.fastmcp import FastMCP
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse
import uvicorn

ROOT = Path(os.environ.get("CODESPACE_WORKSPACE", "/workspaces")).resolve()
TOKEN = os.environ.get("MCP_BRIDGE_TOKEN", "").strip()
HOST = os.environ.get("MCP_BRIDGE_HOST", "0.0.0.0")
PORT = int(os.environ.get("PORT", os.environ.get("MCP_BRIDGE_PORT", "8000")))
MAX_TEXT_BYTES = 200_000

if not TOKEN:
    raise RuntimeError("MCP_BRIDGE_TOKEN is required; refusing to start without authentication.")

mcp = FastMCP(
    "Stickman-2 Codespace Bridge",
    instructions=(
        "Tools can inspect the workspace. File creation, file updates, and dependency "
        "installation are state-changing operations: call them only when the user has "
        "explicitly requested that specific change. Never delete files, run arbitrary "
        "shell commands, commit, or push."
    ),
)


def workspace_root() -> Path:
    candidate = Path(os.environ.get("STICKMAN_PROJECT_DIR", str(ROOT / "Stickman-2")))
    resolved = candidate.resolve()
    if not resolved.is_dir():
        raise ValueError(f"Project directory does not exist: {resolved}")
    return resolved


def safe_path(relative_path: str) -> Path:
    root = workspace_root()
    if not relative_path or Path(relative_path).is_absolute():
        raise ValueError("Use a non-empty relative path inside the project.")
    target = (root / relative_path).resolve()
    if target != root and root not in target.parents:
        raise ValueError("Path escapes the project directory.")
    current = root
    for part in Path(relative_path).parts:
        current = current / part
        if current.is_symlink():
            raise ValueError("Symbolic links are not allowed.")
    return target


def run_fixed(command: list[str], cwd: Path, timeout: int = 120) -> dict:
    result = subprocess.run(
        command, cwd=cwd, capture_output=True, text=True,
        timeout=timeout, shell=False, check=False,
    )
    return {
        "command": command,
        "returncode": result.returncode,
        "stdout": result.stdout[-12000:],
        "stderr": result.stderr[-12000:],
    }


@mcp.tool()
def bridge_status() -> dict:
    """Return bridge status and configured project directory."""
    return {"status": "ok", "mode": "read-inspect-edit-install", "project_dir": str(workspace_root())}


@mcp.tool()
def list_project_files(
    relative_directory: Annotated[str, "Directory relative to project root; use '.' for root"] = ".",
) -> list[dict]:
    """List files and directories."""
    directory = safe_path(relative_directory)
    if not directory.is_dir():
        raise ValueError("The requested path is not a directory.")
    results = []
    for item in sorted(directory.iterdir(), key=lambda p: p.name.lower()):
        if item.is_symlink():
            continue
        results.append({
            "name": item.name,
            "path": str(item.relative_to(workspace_root())),
            "type": "directory" if item.is_dir() else "file",
            "size": item.stat().st_size if item.is_file() else None,
        })
    return results[:500]


@mcp.tool()
def read_project_file(
    relative_path: Annotated[str, "File path relative to project root"],
    max_chars: Annotated[int, "Maximum characters to return (1-20000)"] = 12000,
) -> str:
    """Read a UTF-8 text file; binary and oversized files are rejected."""
    if not 1 <= max_chars <= 20000:
        raise ValueError("max_chars must be between 1 and 20000.")
    path = safe_path(relative_path)
    if not path.is_file() or path.stat().st_size > MAX_TEXT_BYTES:
        raise ValueError("File is missing, not regular, or larger than 200 KB.")
    data = path.read_bytes()
    if b"\x00" in data:
        raise ValueError("Binary files are not supported.")
    return data.decode("utf-8")[:max_chars]


@mcp.tool()
def create_project_file(
    relative_path: Annotated[str, "New file path relative to project root"],
    content: Annotated[str, "Complete UTF-8 text content for the new file"],
) -> dict:
    """Create a new text file. Fails if the path already exists; never overwrites."""
    path = safe_path(relative_path)
    data = content.encode("utf-8")
    if len(data) > MAX_TEXT_BYTES:
        raise ValueError("Text files are limited to 200 KB.")
    if path.exists():
        raise FileExistsError("File already exists; use update_project_file with its current SHA-256.")
    path.parent.mkdir(parents=True, exist_ok=True)
    # Exclusive creation prevents accidental replacement if another process races.
    with path.open("x", encoding="utf-8", newline="") as handle:
        handle.write(content)
    return {
        "created": str(path.relative_to(workspace_root())),
        "sha256": hashlib.sha256(data).hexdigest(),
        "bytes": len(data),
    }


@mcp.tool()
def update_project_file(
    relative_path: Annotated[str, "Existing text file path relative to project root"],
    content: Annotated[str, "Complete replacement UTF-8 text content"],
    expected_sha256: Annotated[str, "SHA-256 of the current file, obtained by reading it first"],
) -> dict:
    """Update an existing text file only if its current SHA-256 matches expected_sha256."""
    path = safe_path(relative_path)
    if not path.is_file() or path.stat().st_size > MAX_TEXT_BYTES:
        raise ValueError("File is missing, not regular, or larger than 200 KB.")
    current = path.read_bytes()
    actual = hashlib.sha256(current).hexdigest()
    if actual.lower() != expected_sha256.lower():
        raise RuntimeError(f"File changed since it was read. Current SHA-256 is {actual}; re-read before retrying.")
    if b"\x00" in current:
        raise ValueError("Binary files are not supported.")
    data = content.encode("utf-8")
    if len(data) > MAX_TEXT_BYTES:
        raise ValueError("Text files are limited to 200 KB.")
    temp = path.with_name(path.name + ".mcp-bridge-tmp")
    if temp.exists():
        raise FileExistsError("Temporary update file already exists; inspect it manually.")
    try:
        with temp.open("x", encoding="utf-8", newline="") as handle:
            handle.write(content)
        # Recheck immediately before atomic replacement to reduce lost-update risk.
        if hashlib.sha256(path.read_bytes()).hexdigest() != actual:
            raise RuntimeError("File changed during update; original was not replaced.")
        os.replace(temp, path)
    finally:
        if temp.exists():
            temp.unlink()
    return {
        "updated": str(path.relative_to(workspace_root())),
        "previous_sha256": actual,
        "sha256": hashlib.sha256(data).hexdigest(),
        "bytes": len(data),
    }


@mcp.tool()
def install_python_requirements(
    requirements_path: Annotated[str, "Existing requirements.txt path relative to project root"],
) -> dict:
    """Install packages from a named in-project requirements file when explicitly requested."""
    path = safe_path(requirements_path)
    if not path.is_file() or path.name not in {"requirements.txt", "requirements-dev.txt"}:
        raise ValueError("Only requirements.txt or requirements-dev.txt files can be installed.")
    if path.stat().st_size > 50000:
        raise ValueError("Requirements file exceeds the 50 KB safety limit.")
    return run_fixed(
        ["python", "-m", "pip", "install", "-r", str(path)],
        cwd=workspace_root(), timeout=600,
    )


@mcp.tool()
def install_node_dependencies(
    relative_directory: Annotated[str, "Directory containing package-lock.json and package.json"],
) -> dict:
    """Run npm ci without lifecycle scripts in a project directory with a lockfile."""
    directory = safe_path(relative_directory)
    if not directory.is_dir() or not (directory / "package.json").is_file():
        raise ValueError("A package.json file is required.")
    if not (directory / "package-lock.json").is_file():
        raise ValueError("package-lock.json is required; refusing an unpinned npm install.")
    return run_fixed(
        ["npm", "ci", "--ignore-scripts", "--no-audit", "--no-fund"],
        cwd=directory, timeout=900,
    )


@mcp.tool()
def run_project_check(
    check: Annotated[
        str,
        "Allowed checks: git-status, git-head, python-version, ffmpeg-version, pytest",
    ],
) -> dict:
    """Run one fixed inspection/check command; arbitrary shell is not supported."""
    commands = {
        "git-status": ["git", "status", "--short", "--branch"],
        "git-head": ["git", "log", "-1", "--oneline"],
        "python-version": ["python", "--version"],
        "ffmpeg-version": ["ffmpeg", "-version"],
        "pytest": ["python", "-m", "pytest", "-q"],
    }
    if check not in commands:
        raise ValueError(f"Unsupported check. Choose one of: {', '.join(commands)}")
    return run_fixed(commands[check], cwd=workspace_root(), timeout=120 if check == "pytest" else 20)


class BearerTokenMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        if request.url.path == "/health":
            return JSONResponse({"status": "ok", "mode": "authenticated"})
        supplied = request.headers.get("authorization", "")
        if supplied != f"Bearer {TOKEN}":
            return JSONResponse({"error": "Unauthorized"}, status_code=401)
        return await call_next(request)


if __name__ == "__main__":
    app = mcp.streamable_http_app()
    app.add_middleware(BearerTokenMiddleware)
    uvicorn.run(app, host=HOST, port=PORT)
