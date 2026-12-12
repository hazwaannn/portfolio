import { handleContact } from './contactHandler.js'

function middleware(req, res, next) {
  const pathname = (req.url || '').split('?')[0]
  if (pathname !== '/api/contact') return next()

  Promise.resolve(handleContact(req, res)).catch((error) => {
    console.error('[contact-api]', error)
    if (!res.headersSent) {
      res.statusCode = 500
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.end(JSON.stringify({ ok: false, message: 'Gagal mengirim pesan.' }))
    }
  })
}

export function contactApiPlugin() {
  return {
    name: 'portfolio-contact-api',
    configureServer(server) {
      server.middlewares.use(middleware)
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware)
    },
  }
}
