"""Read-only MCP bridge for a GitHub Codespace.

Exposes a deliberately small set of repository inspection tools.
No file-write, delete, git-commit, or shell passthrough tools are provided.
"""
from __future__ import annotations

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

if not TOKEN:
    raise RuntimeError("MCP_BRIDGE_TOKEN is required; refusing to start without authentication.")

mcp = FastMCP(
    "Stickman-2 Read-only Codespace Bridge",
    instructions=(
        "Read-only inspection tools for the Stickman-2 workspace. "
        "Never claim to have changed files. No write or delete tools exist."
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
    target = (root / relative_path).resolve()
    if target != root and root not in target.parents:
        raise ValueError("Path escapes the project directory.")
    if target.is_symlink():
        raise ValueError("Symbolic links are not readable through this bridge.")
    return target


@mcp.tool()
def bridge_status() -> dict:
    """Return bridge status and the configured project directory."""
    root = workspace_root()
    return {"status": "ok", "mode": "read-only", "project_dir": str(root)}


@mcp.tool()
def list_project_files(
    relative_directory: Annotated[str, "Directory relative to the project root; use '.' for root"] = ".",
) -> list[dict]:
    """List files and directories without reading file contents."""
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
    relative_path: Annotated[str, "File path relative to the project root"],
    max_chars: Annotated[int, "Maximum characters to return (1-20000)"] = 12000,
) -> str:
    """Read a UTF-8 text file inside the project; binary and oversized files are rejected."""
    if not 1 <= max_chars <= 20000:
        raise ValueError("max_chars must be between 1 and 20000.")
    path = safe_path(relative_path)
    if not path.is_file():
        raise ValueError("The requested path is not a file.")
    if path.stat().st_size > 200_000:
        raise ValueError("File is larger than the 200 KB safety limit.")
    data = path.read_bytes()
    if b"\x00" in data:
        raise ValueError("Binary files are not supported.")
    return data.decode("utf-8")[:max_chars]


@mcp.tool()
def run_project_check(
    check: Annotated[
        str,
        "Allowed checks: git-status, git-head, python-version, ffmpeg-version, pytest",
    ],
) -> dict:
    """Run one fixed, read-only inspection/check command; arbitrary shell is not supported."""
    commands = {
        "git-status": ["git", "status", "--short", "--branch"],
        "git-head": ["git", "log", "-1", "--oneline"],
        "python-version": ["python", "--version"],
        "ffmpeg-version": ["ffmpeg", "-version"],
        "pytest": ["python", "-m", "pytest", "-q"],
    }
    if check not in commands:
        raise ValueError(f"Unsupported check. Choose one of: {', '.join(commands)}")
    result = subprocess.run(
        commands[check],
        cwd=workspace_root(),
        capture_output=True,
        text=True,
        timeout=120 if check == "pytest" else 20,
        shell=False,
        check=False,
    )
    return {
        "check": check,
        "returncode": result.returncode,
        "stdout": result.stdout[-12000:],
        "stderr": result.stderr[-12000:],
    }


class BearerTokenMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        if request.url.path == "/health":
            return JSONResponse({"status": "ok", "mode": "read-only"})
        supplied = request.headers.get("authorization", "")
        if supplied != f"Bearer {TOKEN}":
            return JSONResponse({"error": "Unauthorized"}, status_code=401)
        return await call_next(request)


if __name__ == "__main__":
    app = mcp.streamable_http_app()
    app.add_middleware(BearerTokenMiddleware)
    uvicorn.run(app, host=HOST, port=PORT)
