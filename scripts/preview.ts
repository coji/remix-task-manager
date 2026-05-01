import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'

const DIST = 'dist'
const PORT = 4173
const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.map': 'application/json',
}

const server = createServer((req, res) => {
  const url = req.url ?? '/'
  const safe = normalize(url).replace(/^(\.\.[/])+/, '')
  const filePath = join(DIST, safe === '/' ? 'index.html' : safe)
  try {
    const data = readFileSync(filePath)
    res.setHeader(
      'Content-Type',
      MIME[extname(filePath)] ?? 'application/octet-stream',
    )
    res.end(data)
  } catch {
    res.statusCode = 404
    res.end('Not found')
  }
})

server.listen(PORT, () => {
  console.log(`  ➜  Local:   http://localhost:${PORT}/`)
})
