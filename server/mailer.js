import dotenv from 'dotenv'
import nodemailer from 'nodemailer'

dotenv.config()

let transporter
let cachedKey = ''

const getUser = () => process.env.GMAIL_USER || 'hazwanadji44@gmail.com'

const cleanHeader = (value) =>
  String(value ?? '')
    .replace(/[\r\n<>"]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120)

const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[char])

export function mailConfig() {
  dotenv.config()
  return { user: getUser(), hasPassword: Boolean(process.env.GMAIL_APP_PASSWORD) }
}

export async function sendContactMail(input) {
  // Baca ulang .env supaya perubahan App Password langsung dipakai tanpa restart.
  dotenv.config()

  const user = getUser()
  const password = process.env.GMAIL_APP_PASSWORD
  if (!password) {
    const error = new Error('GMAIL_APP_PASSWORD belum diisi di file .env')
    error.code = 'MAIL_CONFIG'
    throw error
  }

  const key = `${user}:${password}`
  if (!transporter || cachedKey !== key) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass: password },
    })
    cachedKey = key
  }

  const name = cleanHeader(input.name) || 'Tanpa nama'
  const email = cleanHeader(input.email)
  const subject = cleanHeader(input.subject) || 'Pesan dari portfolio'
  const message = String(input.message ?? '').trim().slice(0, 5000)
  const time = new Date().toLocaleString('id-ID', {
    timeZone: 'Asia/Jakarta',
    dateStyle: 'full',
    timeStyle: 'short',
  })

  return transporter.sendMail({
    from: `"Portfolio Contact" <${user}>`,
    replyTo: `"${name}" <${email}>`,
    to: user,
    subject: `[Portfolio] ${subject}`,
    text: [
      `Pesan baru dari portfolio ${user}.`,
      '',
      `Nama    : ${name}`,
      `Email   : ${email}`,
      `Subject : ${subject}`,
      `Waktu   : ${time}`,
      '',
      message,
    ].join('\n'),
    html: `
      <div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;line-height:1.6;color:#18181b">
        <h2 style="margin:0 0 16px;font-size:18px">Pesan baru dari portfolio</h2>
        <p style="margin:0 0 8px"><strong>Nama:</strong> ${escapeHtml(name)}</p>
        <p style="margin:0 0 8px"><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p style="margin:0 0 8px"><strong>Subject:</strong> ${escapeHtml(subject)}</p>
        <p style="margin:0 0 20px;color:#71717a"><strong>Waktu:</strong> ${escapeHtml(time)}</p>
        <div style="padding:16px;border:1px solid #e4e4e7;border-radius:12px;white-space:pre-wrap">${escapeHtml(message)}</div>
        <p style="margin-top:20px;font-size:12px;color:#a1a1aa">Balas email ini untuk menjawab ${escapeHtml(name)}.</p>
      </div>
    `,
  })
}
