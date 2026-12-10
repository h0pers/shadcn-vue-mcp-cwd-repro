#!/bin/sh
# Starts the shadcn-vue MCP server twice and asks it for the project's registries:
# once from the repo root with --cwd app, once from inside app/.
# app/components.json adds the @acme registry, so both runs should list @shadcn and @acme.
set -e
version=${SHADCN_VUE_VERSION:-2.9.0}
root=$(cd "$(dirname "$0")" && pwd)

registries() {
  printf '%s\n' \
    '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"repro","version":"0"}}}' \
    '{"jsonrpc":"2.0","method":"notifications/initialized"}' \
    '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"get_project_registries","arguments":{}}}' \
  | { cat; sleep 15; } | "$@" 2>/dev/null | grep '"id":2}' | grep -o -- '- @[a-z-]*' | tr '\n' ' '
  echo
}

echo "shadcn-vue@$version"
cd "$root"
with_cwd=$(registries npx -y "shadcn-vue@$version" mcp --cwd app)
cd "$root/app"
inside=$(registries npx -y "shadcn-vue@$version" mcp)
echo "started in repo root with --cwd app: $with_cwd"
echo "started inside app/:                 $inside"

case "$inside" in
  *@acme*) ;;
  *) echo "ERROR: the server didn't list @acme even when started inside app/; check the setup"; exit 2 ;;
esac
case "$with_cwd" in
  *@acme*) echo "OK: --cwd app is honored"; exit 0 ;;
  *) echo "BUG: --cwd app is ignored; app/components.json was not read"; exit 1 ;;
esac
