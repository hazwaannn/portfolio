import 'dotenv/config'
import http from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { handleContact } from './contactHandler.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const port = Number(process.env.PORT || 3001)

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
}

async function resolveFile(pathname) {
  const relative = decodeURIComponent(pathname).replace(/^\/+/, '')
  const target = path.resolve(dist, relative || 'index.html')

  if (target !== dist && !target.startsWith(dist + path.sep)) return null

  try {
    const info = await stat(target)
    return info.isDirectory() ? path.join(target, 'index.html') : target
  } catch {
    return path.join(dist, 'index.html')
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`)

  if (url.pathname === '/api/contact') return handleContact(req, res)

  const target = await resolveFile(url.pathname)
  if (!target) {
    res.statusCode = 403
    return res.end('Forbidden')
  }

  try {
    const data = await readFile(target)
    res.statusCode = 200
    res.setHeader('Content-Type', mime[path.extname(target).toLowerCase()] || 'application/octet-stream')
    res.end(req.method === 'HEAD' ? undefined : data)
  } catch {
    res.statusCode = 404
    res.end('Not found')
  }
})

server.listen(port, () => {
  console.log(`Portfolio + contact API berjalan di http://localhost:${port}`)
})
