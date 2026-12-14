# Stickman-2 Codespace MCP Bridge (read-only)

This is a first, intentionally read-only bridge prototype. It does **not** modify files,
run arbitrary shell commands, create commits, or delete anything.

## Tools exposed

- `bridge_status`
- `list_project_files`
- `read_project_file` (UTF-8 text only, max 200 KB)
- `run_project_check` with a fixed allowlist: git status, latest commit, Python version,
  FFmpeg version, and pytest

## Install in a Codespace

1. Open the Stickman-2 Codespace and confirm the repository working tree first.
2. Install dependencies in the Codespace environment:

   ```bash
   python -m pip install -r tools/codespace-bridge/requirements.txt
   ```

3. Create a long random secret locally and add it as a **Codespaces secret** named
   `MCP_BRIDGE_TOKEN`. Do not put the real value in Git, chat, or this file.
4. Set `STICKMAN_PROJECT_DIR` to the exact project directory in that Codespace.
   The repository currently has a directory named `AI FILM STUDIO`; verify its
   actual Codespace path before setting this variable.
5. Start the bridge:

   ```bash
   python tools/codespace-bridge/server.py
   ```

6. In the Codespaces **Ports** tab, inspect port 8000. Keep it **Private** initially.
   A remote ChatGPT MCP client cannot reach a private forwarded port. Do not make it
   Public until an authenticated, supported remote MCP connection has been configured.
7. Health check: `/health`. The MCP endpoint is provided by the Python MCP SDK's
   Streamable HTTP transport (default path `/mcp`).

## Important connection limitation

Adding this server to a repository does not automatically connect it to ChatGPT.
A ChatGPT custom remote MCP connection must be configured separately and must support
the server's Streamable HTTP transport and bearer-token authentication. Availability
and setup depend on the ChatGPT client/account settings. Do not expose the Codespace
port publicly or share the token merely to test connectivity.

## Safety boundary

This prototype has no write, delete, arbitrary command, git commit, or git push tool.
The `pytest` check executes the repository's test suite, so only run it in a workspace
whose code you trust. Review any future request to expand the tool allowlist before
adding capabilities.
