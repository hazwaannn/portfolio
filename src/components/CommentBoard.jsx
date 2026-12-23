import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Heart, MessageCircle, Send, Smile, Trash2 } from 'lucide-react'
import { profile } from '../data/config'
import { useI18n } from '../i18n/LanguageProvider'
import { changeLikes, createComment, deleteComment, fetchComments, hasPublicBackend } from '../lib/commentsApi'

const STORE_KEY = 'portfolio:comments:v1'
const NAME_KEY = 'portfolio:comment-name'
const TOKEN_KEY = 'portfolio:comment-token'
const MINE_KEY = 'portfolio:comment-mine:v1'
const LIKED_KEY = 'portfolio:comment-liked:v1'
const MAX = 280
const EASE = [0.16, 1, 0.3, 1]
const EMOJIS = ['🙂', '🔥', '👏', '❤️', '✨']

const AVATARS = [
  'bg-violet/15 text-violet',
  'bg-cyan/15 text-cyan',
  'bg-blue/15 text-blue',
  'bg-violet/10 text-violet',
]

const seedComment = (text) => ({
  id: 'welcome',
  name: profile.name,
  text,
  ts: Date.parse('2026-12-11T09:00:00+07:00'),
  likes: 0,
  liked: false,
  owner: true,
  mine: false,
  replies: [],
})

const readJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

const saveJson = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage penuh atau diblokir */
  }
}

const readComments = (seed) => {
  const parsed = readJson(STORE_KEY, null)
  return Array.isArray(parsed) ? parsed : [seedComment(seed)]
}

const fromRows = (rows, mineIds, likedIds) => {
  const roots = []
  const byId = new Map()
  for (const row of rows || []) {
    const item = {
      id: row.id,
      name: row.name,
      text: row.text,
      ts: Date.parse(row.created_at) || Date.now(),
      likes: Number(row.likes) || 0,
      liked: likedIds.has(row.id),
      owner: false,
      mine: mineIds.has(row.id),
      replies: [],
    }
    byId.set(item.id, item)
    const parent = row.parent_id ? byId.get(row.parent_id) : null
    if (parent) parent.replies.push(item)
    else roots.push(item)
  }
  return roots
}

const uid = () => (globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : String(Date.now() + Math.random()))

const avatarClass = (name = '') => {
  let hash = 0
  for (let i = 0; i < name.length; i += 1) hash = (hash * 31 + name.charCodeAt(i)) >>> 0
  return AVATARS[hash % AVATARS.length]
}

const initials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  return (parts[0][0] + (parts[1]?.[0] || '')).toUpperCase()
}

const when = (ts, time) => {
  const diff = Math.max(0, Date.now() - ts)
  const sec = Math.floor(diff / 1000)
  if (sec < 60) return time.justNow
  if (sec < 3600) return time.minutes.replace('{n}', Math.floor(sec / 60))
  if (sec < 86400) return time.hours.replace('{n}', Math.floor(sec / 3600))
  if (sec < 604800) return time.days.replace('{n}', Math.floor(sec / 86400))
  return new Date(ts).toLocaleDateString(time.locale, { day: 'numeric', month: 'short', year: 'numeric' })
}

const Avatar = ({ name, size = 'md' }) => (
  <span
    aria-hidden="true"
    className={`grid shrink-0 place-items-center rounded-full border border-line/10 font-mono font-semibold ${avatarClass(name)} ${
      size === 'sm' ? 'h-7 w-7 text-[10px]' : 'h-10 w-10 text-xs'
    }`}
  >
    {initials(name)}
  </span>
)

const Action = ({ children, active = false, className = '', ...props }) => (
  <button
    type="button"
    {...props}
    className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-2.5 text-xs transition duration-300 ${
      active ? 'text-violet' : 'text-muted hover:bg-panel/70 hover:text-fg'
    } ${className}`}
  >
    {children}
  </button>
)

export default function CommentBoard() {
  const { t, fill } = useI18n()
  const time = t.comment.time
  const [comments, setComments] = useState(() =>
    hasPublicBackend ? [seedComment(t.comment.seed)] : readComments(t.comment.seed),
  )
  const [name, setName] = useState(() => {
    try {
      return localStorage.getItem(NAME_KEY) || ''
    } catch {
      return ''
    }
  })
  const [token] = useState(() => {
    try {
      return localStorage.getItem(TOKEN_KEY) || uid()
    } catch {
      return uid()
    }
  })
  const [mineIds, setMineIds] = useState(() => new Set(readJson(MINE_KEY, [])))
  const [likedIds, setLikedIds] = useState(() => new Set(readJson(LIKED_KEY, [])))
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const [mode, setMode] = useState('newest')
  const [replyTo, setReplyTo] = useState(null)
  const [replyDraft, setReplyDraft] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const listRef = useRef(null)

  useEffect(() => {
    try {
      localStorage.setItem(NAME_KEY, name.trim())
      localStorage.setItem(TOKEN_KEY, token)
    } catch {
      /* abaikan */
    }
  }, [name, token])

  const refresh = useCallback(async () => {
    try {
      const rows = await fetchComments()
      setComments([seedComment(t.comment.seed), ...fromRows(rows, mineIds, likedIds)])
    } catch (err) {
      console.warn('[comments] gagal memuat komentar publik:', err)
      setNotice(t.comment.syncError)
    }
  }, [mineIds, likedIds, t.comment.seed, t.comment.syncError])

  useEffect(() => {
    if (!hasPublicBackend) return
    refresh()
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') refresh()
    }, 15000)
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [refresh])

  useEffect(() => {
    if (hasPublicBackend) return
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(comments))
    } catch {
      /* storage penuh atau diblokir: komentar tetap jalan di sesi ini */
    }
  }, [comments])

  useEffect(() => {
    if (hasPublicBackend) return
    const sync = (event) => {
      if (event.key === STORE_KEY) setComments(readComments(t.comment.seed))
    }
    addEventListener('storage', sync)
    return () => removeEventListener('storage', sync)
  }, [t.comment.seed])

  const total = useMemo(() => comments.reduce((n, c) => n + 1 + (c.replies?.length || 0), 0), [comments])

  const ordered = useMemo(() => {
    const list = [...comments]
    if (mode === 'top') {
      list.sort((a, b) => b.likes + (b.replies?.length || 0) - (a.likes + (a.replies?.length || 0)) || b.ts - a.ts)
    } else {
      list.sort((a, b) => b.ts - a.ts)
    }
    return list
  }, [comments, mode])

  const author = () => (name.trim() || t.comment.guest).slice(0, 24)

  const publish = async (event) => {
    event.preventDefault()
    const text = draft.trim()
    if (!text) {
      setError(t.comment.emptyError)
      return
    }
    const person = author()
    const body = text.slice(0, MAX)
    if (busy) return
    setBusy(true)
    if (hasPublicBackend) {
      try {
        const created = await createComment({ name: person, text: body, token })
        if (!created?.id) throw new Error('ID komentar tidak diterima')
        const next = new Set([...mineIds, created.id])
        setMineIds(next)
        saveJson(MINE_KEY, [...next])
        setComments((prev) => [
          ...prev,
          {
            id: created.id,
            name: person,
            text: body,
            ts: Date.parse(created.created_at) || Date.now(),
            likes: 0,
            liked: false,
            owner: false,
            mine: true,
            replies: [],
          },
        ])
        setDraft('')
        setError('')
        setMode('newest')
        setNotice(fill(t.comment.added, { name: person }))
        requestAnimationFrame(() => listRef.current?.scrollTo({ top: 0, behavior: 'smooth' }))
      } catch (err) {
        console.warn('[comments] gagal mengirim komentar:', err)
        setNotice(t.comment.syncError)
      } finally {
        setBusy(false)
      }
      return
    }
    setComments((prev) => [
      {
        id: uid(),
        name: person,
        text: body,
        ts: Date.now(),
        likes: 0,
        liked: false,
        owner: false,
        mine: true,
        replies: [],
      },
      ...prev,
    ])
    setDraft('')
    setError('')
    setMode('newest')
    setNotice(fill(t.comment.added, { name: person }))
    setBusy(false)
    requestAnimationFrame(() => listRef.current?.scrollTo({ top: 0, behavior: 'smooth' }))
  }

  const reply = async (event, parentId) => {
    event.preventDefault()
    const text = replyDraft.trim()
    if (!text || busy) return
    const body = text.slice(0, MAX)
    setBusy(true)
    if (hasPublicBackend) {
      try {
        const created = await createComment({ parentId, name: author(), text: body, token })
        if (!created?.id) throw new Error('ID balasan tidak diterima')
        const next = new Set([...mineIds, created.id])
        setMineIds(next)
        saveJson(MINE_KEY, [...next])
        setComments((prev) =>
          prev.map((c) =>
            c.id === parentId
              ? {
                  ...c,
                  replies: [
                    ...(c.replies || []),
                    { id: created.id, name: author(), text: body, ts: Date.parse(created.created_at) || Date.now(), mine: true },
                  ],
                }
              : c,
          ),
        )
        setReplyDraft('')
        setReplyTo(null)
        setNotice(t.comment.replyAdded)
      } catch (err) {
        console.warn('[comments] gagal mengirim balasan:', err)
        setNotice(t.comment.syncError)
      } finally {
        setBusy(false)
      }
      return
    }
    setComments((prev) =>
      prev.map((c) =>
        c.id === parentId
          ? {
              ...c,
              replies: [...(c.replies || []), { id: uid(), name: author(), text: body, ts: Date.now(), mine: true }],
            }
          : c,
      ),
    )
    setReplyDraft('')
    setReplyTo(null)
    setNotice(t.comment.replyAdded)
    setBusy(false)
  }

  const toggleLike = async (id) => {
    const target = comments.find((c) => c.id === id)
    if (!target) return
    const delta = target.liked ? -1 : 1
    const nextLiked = new Set(likedIds)
    if (target.liked) nextLiked.delete(id)
    else nextLiked.add(id)
    setLikedIds(nextLiked)
    saveJson(LIKED_KEY, [...nextLiked])
    setComments((prev) =>
      prev.map((c) => (c.id === id ? { ...c, liked: !c.liked, likes: Math.max(0, c.likes + delta) } : c)),
    )
    if (!hasPublicBackend || id === 'welcome') return
    try {
      const likes = await changeLikes(id, delta)
      if (typeof likes === 'number') {
        setComments((prev) => prev.map((c) => (c.id === id ? { ...c, likes } : c)))
      }
    } catch (err) {
      console.warn('[comments] gagal menyimpan suka:', err)
      setLikedIds(likedIds)
      saveJson(LIKED_KEY, [...likedIds])
      setComments((prev) => prev.map((c) => (c.id === id ? { ...c, liked: target.liked, likes: target.likes } : c)))
      setNotice(t.comment.syncError)
    }
  }

  const remove = async (id) => {
    if (hasPublicBackend && id !== 'welcome') {
      try {
        await deleteComment(id, token)
      } catch (err) {
        console.warn('[comments] gagal menghapus komentar:', err)
        setNotice(t.comment.syncError)
        return
      }
      const next = new Set(mineIds)
      next.delete(id)
      setMineIds(next)
      saveJson(MINE_KEY, [...next])
    }
    setComments((prev) => prev.filter((c) => c.id !== id))
    setNotice(t.comment.deleted)
  }

  const addEmoji = (emoji) => {
    setDraft((prev) => (prev + emoji).slice(0, MAX))
    setError('')
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.8, ease: EASE }}
      className="bento-card mt-10 min-w-0 md:mt-16"
    >
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line/10 p-5 md:p-7">
        <div>
          <span className="label !text-violet">{t.comment.kicker}</span>
          <h3 className="mt-1.5 font-display text-2xl font-semibold tracking-tight md:text-3xl">{t.comment.title}</h3>
          <p className="mt-1 text-sm text-muted">{t.comment.desc}</p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-line/15 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
          <MessageCircle size={13} className="text-violet" />
          {fill(total === 1 ? t.comment.countOne : t.comment.count, { n: total })}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 p-5 md:p-7 lg:grid-cols-12 lg:gap-8">
        {/* Composer */}
        <form onSubmit={publish} className="min-w-0 lg:col-span-5">
          <div className="flex items-center gap-3">
            <Avatar name={name.trim() || t.comment.guest} />
            <label className="min-w-0 flex-1">
              <span className="sr-only">{t.comment.nameSr}</span>
              <input
                className="input !py-2.5 text-sm"
                value={name}
                onChange={(event) => setName(event.target.value.slice(0, 24))}
                placeholder={t.comment.namePlaceholder}
                autoComplete="nickname"
                maxLength={24}
              />
            </label>
          </div>

          <label className="mt-3 block">
            <span className="sr-only">{t.comment.commentSr}</span>
            <textarea
              className="input min-h-[120px] resize-none leading-relaxed"
              value={draft}
              onChange={(event) => {
                setDraft(event.target.value.slice(0, MAX))
                setError('')
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) publish(event)
              }}
              placeholder={t.comment.commentPlaceholder}
              maxLength={MAX}
            />
          </label>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              {EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => addEmoji(emoji)}
                  aria-label={fill(t.comment.emojiAria, { emoji })}
                  className="grid h-11 w-11 place-items-center rounded-full text-base transition hover:bg-panel/70"
                >
                  {emoji}
                </button>
              ))}
            </div>
            <span className={`font-mono text-[11px] tabular-nums ${draft.length >= MAX ? 'text-red-500' : 'text-muted'}`}>
              {draft.length}/{MAX}
            </span>
          </div>

          {error && (
            <p role="alert" className="mt-2 text-xs text-red-500">
              {error}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] text-muted">
              <Smile size={13} /> {t.comment.ctrlHint}
            </span>
            <button type="submit" className="btn-solid min-h-[44px] disabled:opacity-50" disabled={!draft.trim() || busy}>
              <Send size={15} /> {t.comment.send}
            </button>
          </div>

          <p className="mt-3 text-[11px] leading-relaxed text-muted">{t.comment.stored}</p>
        </form>

        {/* Feed */}
        <div className="min-w-0 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between gap-3 border-b border-line/10 pb-2.5">
            <div className="flex items-center gap-1">
              {[
                ['newest', t.comment.newest],
                ['top', t.comment.top],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setMode(key)}
                  aria-pressed={mode === key}
                  className={`min-h-[44px] rounded-full px-3 text-xs font-medium transition ${
                    mode === key ? 'bg-fg text-bg' : 'text-muted hover:text-fg'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <span className="label hidden !text-[10px] sm:inline">{t.comment.live}</span>
          </div>

          <div
            ref={listRef}
            data-lenis-prevent
            className="max-h-[60vh] space-y-3 overflow-y-auto overscroll-contain pr-1 md:max-h-[520px]"
          >
            {ordered.length === 0 ? (
              <div className="grid place-items-center rounded-2xl border border-dashed border-line/15 px-5 py-12 text-center">
                <span className="grid h-11 w-11 place-items-center rounded-full border border-line/10 bg-bg/50 text-violet">
                  <MessageCircle size={18} />
                </span>
                <p className="mt-3 text-sm font-medium">{t.comment.emptyTitle}</p>
                <p className="mt-1 text-xs text-muted">{t.comment.emptyDesc}</p>
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {ordered.map((c) => (
                  <motion.article
                    key={c.id}
                    layout
                    initial={{ opacity: 0, y: -10, scale: 0.99 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.35, ease: EASE }}
                    className="rounded-2xl border border-line/10 bg-bg/30 p-3.5 transition-colors duration-300 hover:border-violet/25 hover:bg-panel/50 md:p-4"
                  >
                    <div className="flex gap-3">
                      <Avatar name={c.name} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="truncate text-sm font-semibold">{c.name}</span>
                          {c.owner && (
                            <span className="rounded-full bg-violet/15 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-violet">
                              {t.comment.owner}
                            </span>
                          )}
                          <time className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted" dateTime={new Date(c.ts).toISOString()}>
                            {when(c.ts, time)}
                          </time>
                        </div>
                        <p className="mt-1.5 whitespace-pre-wrap break-words text-sm leading-relaxed text-fg/90">
                          {c.id === 'welcome' ? t.comment.seed : c.text}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-1">
                          <Action
                            active={c.liked}
                            onClick={() => toggleLike(c.id)}
                            aria-pressed={c.liked}
                            aria-label={fill(t.comment.likeAria, { name: c.name })}
                          >
                            <Heart size={15} className={c.liked ? 'fill-current' : ''} />
                            {c.likes > 0 ? c.likes : t.comment.like}
                          </Action>
                          <Action
                            onClick={() => {
                              setReplyTo((prev) => (prev === c.id ? null : c.id))
                              setReplyDraft('')
                            }}
                            aria-expanded={replyTo === c.id}
                            aria-label={fill(t.comment.replyAria, { name: c.name })}
                          >
                            <MessageCircle size={15} /> {t.comment.reply}
                          </Action>
                          {c.mine && (
                            <Action onClick={() => remove(c.id)} aria-label={t.comment.deleteAria} className="hover:text-red-500">
                              <Trash2 size={14} /> {t.comment.delete}
                            </Action>
                          )}
                        </div>

                        {c.replies?.length > 0 && (
                          <ul className="mt-3 space-y-3 border-l border-line/15 pl-3">
                            {c.replies.map((r) => (
                              <li key={r.id} className="flex gap-2.5">
                                <Avatar name={r.name} size="sm" />
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-x-2">
                                    <span className="truncate text-[13px] font-semibold">{r.name}</span>
                                    <time className="font-mono text-[10px] text-muted" dateTime={new Date(r.ts).toISOString()}>
                                      {when(r.ts, time)}
                                    </time>
                                  </div>
                                  <p className="mt-1 whitespace-pre-wrap break-words text-[13px] leading-relaxed text-fg/85">{r.text}</p>
                                </div>
                              </li>
                            ))}
                          </ul>
                        )}

                        {replyTo === c.id && (
                          <form onSubmit={(event) => reply(event, c.id)} className="mt-3 flex items-end gap-2">
                            <label className="min-w-0 flex-1">
                              <span className="sr-only">{fill(t.comment.replyAria, { name: c.name })}</span>
                              <input
                                className="input !py-2.5 text-sm"
                                value={replyDraft}
                                onChange={(event) => setReplyDraft(event.target.value.slice(0, MAX))}
                                placeholder={fill(t.comment.replyPlaceholder, { name: c.name })}
                                maxLength={MAX}
                                autoFocus
                              />
                            </label>
                            <button
                              type="submit"
                              aria-label={t.comment.replySendAria}
                              className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-fg text-bg transition hover:opacity-85 disabled:opacity-40"
                              disabled={!replyDraft.trim() || busy}
                            >
                              <Send size={15} />
                            </button>
                          </form>
                        )}
                      </div>
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
            )}
          </div>

          <p className="sr-only" role="status" aria-live="polite">
            {notice}
          </p>
        </div>
      </div>
    </motion.div>
  )
}
