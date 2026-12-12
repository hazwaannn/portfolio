import { sendContactMail } from './mailer.js'

const MAX_BODY = 32 * 1024
const str = (value) => String(value ?? '').trim()

const json = (res, status, payload) => {
  const body = JSON.stringify(payload)
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Content-Length', Buffer.byteLength(body))
  res.end(body)
}

const badRequest = (message) => {
  const error = new Error(message)
  error.status = 400
  return error
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body

  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > MAX_BODY) {
      const error = new Error('Payload terlalu besar')
      error.status = 413
      throw error
    }
    chunks.push(chunk)
  }
  if (!chunks.length) return {}

  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    throw badRequest('Format JSON tidak valid.')
  }
}

function validate(body) {
  const errors = {}
  if (str(body.name).length < 2) errors.name = 'Nama minimal 2 karakter.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str(body.email))) errors.email = 'Format email tidak valid.'
  if (str(body.subject).length < 3) errors.subject = 'Subject minimal 3 karakter.'
  if (str(body.message).length < 10) errors.message = 'Pesan minimal 10 karakter.'
  return errors
}

export async function handleContact(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return json(res, 405, { ok: false, message: 'Metode tidak diizinkan.' })
  }

  try {
    const body = await readBody(req)

    // Honeypot: bot mengisi ini, manusia tidak pernah melihatnya.
    if (str(body.website)) return json(res, 200, { ok: true, message: 'Pesan diterima.' })

    const errors = validate(body)
    if (Object.keys(errors).length) {
      return json(res, 400, { ok: false, message: 'Periksa kembali isian form.', errors })
    }

    await sendContactMail(body)
    return json(res, 200, {
      ok: true,
      message: 'Pesan berhasil dikirim ke Gmail saya. Terima kasih!',
    })
  } catch (error) {
    const status = error.status || (error.code === 'MAIL_CONFIG' ? 503 : 500)
    console.error('[contact-api]', error)
    return json(res, status, {
      ok: false,
      message:
        status === 503
          ? 'Backend email belum dikonfigurasi. Isi GMAIL_APP_PASSWORD di file .env.'
          : 'Gagal mengirim pesan. Coba lagi.',
    })
  }
}
