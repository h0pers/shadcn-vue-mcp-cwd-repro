# shadcn-vue `mcp --cwd` reproduction

Reproduction for [unovue/shadcn-vue#2047](https://github.com/unovue/shadcn-vue/issues/2047): `shadcn-vue mcp --cwd <dir>` doesn't read `<dir>/components.json`, so registries configured there are missing.

`app/components.json` adds one registry, `@acme`. `repro.sh` starts the MCP server twice and calls the `get_project_registries` tool each time:

1. from the repo root with `--cwd app`
2. from inside `app/`, without `--cwd`

## Run

Needs Node and `npx`; no install step.

```sh
npm run repro
```

Test another version with `SHADCN_VUE_VERSION=2.8.2 npm run repro`.

## Expected

Both runs list `@shadcn` and `@acme`.

## Actual

```
shadcn-vue@2.9.0
started in repo root with --cwd app: - @shadcn
started inside app/:                 - @shadcn - @acme
BUG: --cwd app is ignored; app/components.json was not read
```

The script exits 1 while the bug is present and 0 (`OK: --cwd app is honored`) once it is fixed. With `--cwd app` the server still reads `components.json` from the folder it was started in, so `@acme` is missing.
