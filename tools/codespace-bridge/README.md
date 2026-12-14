# Stickman-2 Codespace MCP Bridge

Authenticated MCP bridge for a Codespace. It supports inspection, explicit text-file
creation/updates, and two narrowly scoped dependency installers. It does not expose
arbitrary shell, file deletion, git commit, or git push.

## Tools

- `bridge_status`
- `list_project_files`
- `read_project_file` (UTF-8 text only, max 200 KB)
- `create_project_file` (fails if the target already exists)
- `update_project_file` (requires the current SHA-256 to prevent stale overwrites)
- `install_python_requirements` (only requirements.txt / requirements-dev.txt)
- `install_node_dependencies` (requires package-lock.json; uses npm ci --ignore-scripts)
- `run_project_check` (fixed allowlist: git status/head, Python, FFmpeg, pytest)

## Change and install policy

The bridge exposes tools, not an independent approval dialog. The assistant must call
creation, update, or installation tools only when the user explicitly requests that
specific operation. Before updating a file, read it and supply its current SHA-256.
New-file creation never overwrites an existing path. There is no delete tool and no
arbitrary command runner.

Python package installation can execute package build/install code. Node dependencies
are installed with lifecycle scripts disabled; packages may still execute code when
later used. Install only dependencies appropriate to this project and explain material
risks before proceeding.

## Install in a Codespace

1. Open the Stickman-2 Codespace and verify its working tree before installation.
2. Install bridge dependencies:

   ```bash
   python -m pip install -r tools/codespace-bridge/requirements.txt
   ```

3. Generate a long random token and add it as a **Codespaces secret** named
   `MCP_BRIDGE_TOKEN`. Never commit the real token or paste it into chat.
4. Set `STICKMAN_PROJECT_DIR` to the exact project directory in the Codespace.
   This repository contains `AI FILM STUDIO`; verify the actual checkout path first.
5. Start the bridge:

   ```bash
   python tools/codespace-bridge/server.py
   ```

6. In the Codespaces **Ports** tab, keep port 8000 **Private** initially. Do not expose
   it publicly until a supported authenticated remote MCP connection is configured.
7. Health check: `/health`. MCP Streamable HTTP endpoint: `/mcp`.

## ChatGPT connection limitation

Committing this server does not automatically connect it to ChatGPT. A separate custom
remote MCP connection is required, and the ChatGPT client/account must support the
server transport and bearer-token authentication. Do not share the token or make the
port public as a workaround.

## Safety

This bridge has no file deletion, arbitrary shell, git commit, or git push capability.
The fixed pytest check executes project code; run it only in a workspace you trust.
