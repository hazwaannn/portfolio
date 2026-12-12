import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Link2, Loader2, Send } from 'lucide-react'
import { FaGithub, FaInstagram, FaLinkedin, FaSpotify, FaTiktok } from 'react-icons/fa'
import Section from '../components/Section'
import Split from '../components/Split'
import CommentBoard from '../components/CommentBoard'
import { linktreeLinks, profile } from '../data/config'

const EASE = [0.16, 1, 0.3, 1]
const validate = (v) => {
  const e = {}
  if (v.name.trim().length < 2) e.name = 'Nama minimal 2 karakter.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) e.email = 'Format email tidak valid.'
  if (v.subject.trim().length < 3) e.subject = 'Subject minimal 3 karakter.'
  if (v.message.trim().length < 10) e.message = 'Pesan minimal 10 karakter.'
  return e
}
const socials = [
  ['GitHub', profile.github, FaGithub],
  ['LinkedIn', profile.linkedin, FaLinkedin],
  ['Instagram', profile.instagram, FaInstagram],
  ['TikTok', profile.tiktok, FaTiktok],
  ['Spotify', profile.spotify, FaSpotify],
  ['Linktree', profile.linktree, Link2],
]
const MSG = {
  sent: 'Pesan berhasil dikirim ke Gmail saya. Terima kasih!',
  mailto: 'Aplikasi email dibuka dengan pesan terisi. Kirim dari sana.',
  error: 'Gagal mengirim pesan. Coba lagi, atau kirim lewat email di atas.',
}

// Field didefinisikan di luar Contact supaya input tidak di-unmount saat mengetik.
const F = ({ label, error, children }) => (
  <label className="block text-sm">
    <span className="label mb-1 block">{label}</span>
    {children}
    {error && <span role="alert" className="mt-1 block text-xs text-red-500">{error}</span>}
  </label>
)

export default function Contact() {
  const empty = { name: '', email: '', subject: '', message: '', website: '' }
  const [v, setV] = useState(empty)
  const [err, setErr] = useState({})
  const [status, setStatus] = useState('idle')
  const [info, setInfo] = useState('')

  const change = (k) => (e) => {
    const value = e.target.value
    setV((prev) => ({ ...prev, [k]: value }))
    setErr((prev) => ({ ...prev, [k]: undefined }))
    setInfo('')
    if (status !== 'loading') setStatus('idle')
  }

  const submit = async (e) => {
    e.preventDefault()
    const er = validate(v)
    setErr(er)
    if (Object.keys(er).length) return

    setStatus('loading')
    setInfo('')

    try {
      if (!profile.formEndpoint) {
        await new Promise((r) => setTimeout(r, 500))
        window.open(
          `mailto:${profile.email}?subject=${encodeURIComponent(v.subject)}&body=${encodeURIComponent(`${v.message}\n\n— ${v.name} (${v.email})`)}`,
          '_self',
        )
        setStatus('mailto')
        setV(empty)
        return
      }

      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 12000)
      let response
      let data
      try {
        response = await fetch(profile.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(v),
          signal: controller.signal,
        })
        data = await response.json().catch(() => ({}))
      } finally {
        clearTimeout(timer)
      }

      if (!response.ok) {
        if (data.errors) setErr(data.errors)
        throw new Error(data.message || 'bad response')
      }

      setInfo(data.message || MSG.sent)
      setStatus('sent')
      setV(empty)
    } catch (error) {
      const raw = error.message || ''
      const message =
        error.name === 'AbortError'
          ? 'Server terlalu lama merespons. Coba lagi.'
          : raw === 'bad response'
            ? ''
            : /fetch|network/i.test(raw)
              ? 'Tidak bisa terhubung ke backend. Coba lagi.'
              : raw
      setStatus('error')
      setInfo(message)
    }
  }

  return (
    <Section id="contact" index="05" title="Contact" kicker="mulai obrolan">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="min-w-0 space-y-10 lg:col-span-5"
        >
          <h3 className="max-w-3xl font-display text-3xl font-semibold leading-tight tracking-tight md:text-5xl">
            <Split text="Have an idea? Let's build something meaningful." inView variant="blur" />
          </h3>

          <div>
            <span className="label !text-violet">01 — Email</span>
            <a href={`mailto:${profile.email}`} className="ulink mt-3 inline-block break-all font-display text-xl max-md:py-2 md:text-2xl">
              {profile.email}
            </a>
          </div>

          <div className="bento-card p-5 md:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-line/10 pb-4">
              <span className="label !text-violet">02 — Linktree</span>
              <a href={profile.linktree} target="_blank" rel="noreferrer" className="label inline-flex items-center gap-1 !text-fg max-md:min-h-[44px]">
                <Link2 size={12} /> @hazwannn
              </a>
            </div>
            <p className="text-sm leading-relaxed text-muted">{profile.linktreeBio}</p>
            <ul className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {linktreeLinks.map(({ label, meta, href, icon: Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex h-full items-center gap-3 rounded-xl border border-line/10 bg-bg/30 p-3 transition duration-300 hover:border-violet/40 hover:bg-panel/60"
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line/10 bg-bg/50 text-violet">
                      <Icon size={15} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium">{label}</span>
                      <span className="label block truncate !text-[10px]">{meta}</span>
                    </span>
                    <ArrowUpRight
                      size={14}
                      className="shrink-0 text-muted transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <span className="label !text-violet">03 — Social</span>
            <ul className="mt-3 flex flex-wrap gap-2">
              {socials.map(([label, href, Icon]) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line/15 px-3.5 py-2 text-[13px] transition hover:border-violet/40 hover:bg-panel/50 md:min-h-0 md:px-3 md:text-xs"
                  >
                    <Icon size={14} /> {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ delay: 0.1, duration: 0.85, ease: EASE }}
          className="bento-card min-w-0 p-6 md:p-9 lg:col-span-7"
        >
          <div className="mb-8 flex items-baseline justify-between border-b border-line/10 pb-5">
            <span className="label !text-violet">04 — Form</span>
            <span className="label">05 / contact</span>
          </div>
          <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <F label="Name" error={err.name}><input className="input" value={v.name} onChange={change('name')} autoComplete="name" /></F>
            <F label="Email" error={err.email}><input className="input" type="email" value={v.email} onChange={change('email')} autoComplete="email" /></F>
            <div className="md:col-span-2"><F label="Subject" error={err.subject}><input className="input" value={v.subject} onChange={change('subject')} /></F></div>
            <div className="md:col-span-2"><F label="Message" error={err.message}><textarea className="input min-h-[140px]" value={v.message} onChange={change('message')} /></F></div>

            <label className="sr-only" aria-hidden="true">
              Website
              <input name="website" value={v.website} onChange={change('website')} tabIndex={-1} autoComplete="off" />
            </label>

            <div className="flex flex-wrap items-center gap-4 md:col-span-2">
              <button className="btn-solid disabled:opacity-60" type="submit" disabled={status === 'loading'}>
                {status === 'loading' ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                {status === 'loading' ? 'Sending...' : 'Send Message'}
              </button>
              {MSG[status] && (
                <p role="status" className={`text-sm ${status === 'error' ? 'text-red-500' : 'text-cyan'}`}>
                  {info || MSG[status]}
                </p>
              )}
            </div>
          </form>
        </motion.div>
      </div>
      <CommentBoard />
      <p className="label mt-10 text-center md:mt-16">© {new Date().getFullYear()} {profile.name}</p>
    </Section>
  )
}
