import { build } from 'esbuild'
import { cp, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'

const root = import.meta.dirname // packages/server
const outDir = path.resolve(root, '../../dist')
const migrationsSrc = path.resolve(root, 'src/db/migrations')
const migrationsOut = path.join(outDir, 'migrations')

// CJS interop shim: some bundled dependencies expect require/__dirname/__filename,
// which don't exist in an ESM output by default.
const banner = {
  js: [
    "import { createRequire as __createRequire } from 'node:module';",
    "import { fileURLToPath as __fileURLToPath } from 'node:url';",
    "import { dirname as __pathDirname } from 'node:path';",
    'const require = __createRequire(import.meta.url);',
    'const __filename = __fileURLToPath(import.meta.url);',
    'const __dirname = __pathDirname(__filename);',
  ].join('\n'),
}

await build({
  entryPoints: [path.join(root, 'src/index.ts'), path.join(root, 'src/migrate.ts')],
  outdir: outDir,
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  banner,
  // Optional native/edge deps that pg references but we never use.
  external: ['pg-native', 'cloudflare:sockets'],
  logLevel: 'info',
})

// The programmatic migrator reads the SQL files + meta/_journal.json at runtime,
// so they ship alongside the bundle (they are not part of the JS graph).
await rm(migrationsOut, { recursive: true, force: true })
await cp(migrationsSrc, migrationsOut, { recursive: true })

// Mark the emitted bundles as ESM (the repo root has no "type": "module").
await writeFile(path.join(outDir, 'package.json'), JSON.stringify({ type: 'module' }, null, 2) + '\n')

console.log('server bundled ->', outDir)
