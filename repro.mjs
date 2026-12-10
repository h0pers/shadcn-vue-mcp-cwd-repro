// Starts the shadcn-vue MCP server twice with the official MCP client and asks it
// for the project's registries: once from the repo root with `--cwd app`, once from
// inside app/. app/components.json adds @acme, so both runs should list it.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'

// exit 1 means "bug reproduced"; anything that goes wrong in the script itself exits 2
process.on('uncaughtException', (error) => {
  console.error('ERROR:', error)
  process.exit(2)
})

const root = dirname(fileURLToPath(import.meta.url))
const pkgDir = join(root, 'node_modules', 'shadcn-vue')
const pkg = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8'))
const cli = join(pkgDir, typeof pkg.bin === 'string' ? pkg.bin : pkg.bin['shadcn-vue'])

async function registries({ cwd, args }) {
  const client = new Client({ name: 'repro', version: '1.0.0' })
  await client.connect(new StdioClientTransport({
    command: process.execPath,
    args: [cli, 'mcp', ...args],
    cwd,
    stderr: 'ignore',
  }))
  try {
    const result = await client.callTool({ name: 'get_project_registries', arguments: {} })
    return result.content.map(c => c.text).join('').match(/@[a-z-]+(?=\n)/g) ?? []
  }
  finally {
    await client.close()
  }
}

console.log(`shadcn-vue@${pkg.version}`)
const withCwd = await registries({ cwd: root, args: ['--cwd', 'app'] })
const inside = await registries({ cwd: join(root, 'app'), args: [] })
console.log(`started in repo root with --cwd app: ${withCwd.join(' ')}`)
console.log(`started inside app/:                 ${inside.join(' ')}`)

if (!inside.includes('@acme')) {
  console.log("ERROR: the server didn't list @acme even when started inside app/; check the setup")
  process.exit(2)
}
if (withCwd.includes('@acme')) {
  console.log('OK: --cwd app is honored')
  process.exit(0)
}
console.log('BUG: --cwd app is ignored; app/components.json was not read')
process.exit(1)
