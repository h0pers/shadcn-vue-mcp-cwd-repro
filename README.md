# shadcn-vue `mcp --cwd` reproduction

Reproduction for [unovue/shadcn-vue#2047](https://github.com/unovue/shadcn-vue/issues/2047): `shadcn-vue mcp --cwd <dir>` doesn't read `<dir>/components.json`, so registries configured there are missing.

`app/components.json` adds one registry, `@acme`. [`repro.mjs`](repro.mjs) uses the official MCP client (`@modelcontextprotocol/sdk`) to start the shadcn-vue MCP server twice and call its `get_project_registries` tool:

1. from the repo root with `--cwd app`
2. from inside `app/`, without `--cwd`

Both packages are pinned in `package.json` and `package-lock.json`; the script downloads nothing else and works on macOS, Linux and Windows.

## Run

```sh
npm install
npm run repro
```

To try another version: `npm install -D shadcn-vue@<version>`, then `npm run repro`.

## Expected

Both runs list `@shadcn` and `@acme`.

## Actual

```
shadcn-vue@2.9.0
started in repo root with --cwd app: @shadcn
started inside app/:                 @shadcn @acme
BUG: --cwd app is ignored; app/components.json was not read
```

With `--cwd app` the server still reads `components.json` from the folder it was started in, so `@acme` is missing.

Exit codes: `1` while the bug is present, `0` (`OK: --cwd app is honored`) once it is fixed, `2` if the script or setup itself fails.
