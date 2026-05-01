import { cpSync, existsSync, mkdirSync, rmSync, watch } from 'node:fs'
import * as path from 'node:path'
import * as esbuild from 'esbuild'

const ROOT = path.resolve(import.meta.dirname, '..')
const DIST = path.join(ROOT, 'dist')
const PORT = 5173

function syncStaticFiles() {
  if (existsSync(DIST)) rmSync(DIST, { recursive: true })
  mkdirSync(DIST, { recursive: true })
  // dev は固定パス (entry.js / entry.css) を index.html から直接参照
  cpSync(path.join(ROOT, 'index.html'), path.join(DIST, 'index.html'))
  if (existsSync(path.join(ROOT, 'public'))) {
    cpSync(path.join(ROOT, 'public'), DIST, { recursive: true })
  }
}

async function main() {
  syncStaticFiles()

  const ctx = await esbuild.context({
    entryPoints: [path.join(ROOT, 'src/entry.tsx')],
    bundle: true,
    outdir: path.join(DIST, 'assets'),
    entryNames: '[name]',
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    jsx: 'automatic',
    jsxImportSource: 'remix/ui',
    sourcemap: 'inline',
    loader: { '.json': 'json' },
  })

  await ctx.watch()

  // index.html / public/ の更新を見て自動でコピー
  watch(path.join(ROOT, 'index.html'), () => {
    cpSync(path.join(ROOT, 'index.html'), path.join(DIST, 'index.html'))
  })
  if (existsSync(path.join(ROOT, 'public'))) {
    watch(path.join(ROOT, 'public'), { recursive: true }, () => {
      cpSync(path.join(ROOT, 'public'), DIST, { recursive: true })
    })
  }

  const { port } = await ctx.serve({
    servedir: DIST,
    port: PORT,
  })
  console.log(`  ➜  Local:   http://localhost:${port}/`)
  console.log('     (esbuild watch + serve, no HMR — full reload on change)')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
