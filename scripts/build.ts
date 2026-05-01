import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs'
import * as path from 'node:path'
import * as esbuild from 'esbuild'

const ROOT = path.resolve(import.meta.dirname, '..')
const DIST = path.join(ROOT, 'dist')

function prepareDist() {
  if (existsSync(DIST)) rmSync(DIST, { recursive: true })
  mkdirSync(DIST, { recursive: true })
  // index.html とローカル public/* を dist にコピー
  cpSync(path.join(ROOT, 'index.html'), path.join(DIST, 'index.html'))
  if (existsSync(path.join(ROOT, 'public'))) {
    cpSync(path.join(ROOT, 'public'), DIST, { recursive: true })
  }
}

export const buildOptions: esbuild.BuildOptions = {
  entryPoints: [path.join(ROOT, 'src/entry.tsx')],
  bundle: true,
  outdir: path.join(DIST, 'assets'),
  entryNames: '[name]-[hash]',
  assetNames: '[name]-[hash]',
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  jsx: 'automatic',
  jsxImportSource: 'remix/ui',
  minify: true,
  sourcemap: true,
  metafile: true,
  loader: {
    '.json': 'json',
  },
}

async function generateHtml(metafile: esbuild.Metafile) {
  const { readFileSync, writeFileSync } = await import('node:fs')
  const htmlPath = path.join(DIST, 'index.html')
  let html = readFileSync(htmlPath, 'utf8')

  // metafile の outputs から hash 付きファイル名を引く
  const outputs = Object.keys(metafile.outputs)
  const jsFile = outputs.find((p) => p.endsWith('.js'))?.replace(/^dist\//, '/')
  const cssFile = outputs
    .find((p) => p.endsWith('.css'))
    ?.replace(/^dist\//, '/')

  // 固定パス (/assets/entry.js, /assets/entry.css) を hash 付きに置換
  if (cssFile) {
    html = html.replace('/assets/entry.css', cssFile)
  }
  if (jsFile) {
    html = html.replace('/assets/entry.js', jsFile)
  }
  writeFileSync(htmlPath, html)
}

async function main() {
  prepareDist()
  const result = await esbuild.build(buildOptions)
  if (result.metafile) await generateHtml(result.metafile)
  console.log('✓ build complete →', path.relative(ROOT, DIST))
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
