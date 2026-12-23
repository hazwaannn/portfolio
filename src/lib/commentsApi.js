// Akses publik ke tabel `comments` di Supabase lewat PostgREST.
// Anon key memang publik (publishable); keamanan tabel dijaga RLS + RPC di supabase/setup.sql.
const URL = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '')
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

export const hasPublicBackend = Boolean(URL && KEY)

const request = async (path, options = {}) => {
  const res = await fetch(`${URL}${path}`, {
    ...options,
    headers: {
      apikey: KEY,
      Authorization: `Bearer ${KEY}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })
  if (!res.ok) {
    let message = `HTTP ${res.status}`
    try {
      const body = await res.json()
      message = body.message || body.error || message
    } catch {
      /* respons bukan JSON */
    }
    throw new Error(message)
  }
  const body = await res.text()
  return body ? JSON.parse(body) : null
}

export const fetchComments = () =>
  request('/rest/v1/comments?select=id,parent_id,name,text,likes,created_at&order=created_at.asc')

export const createComment = ({ parentId = null, name, text, token }) =>
  request('/rest/v1/comments?select=id,created_at', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: JSON.stringify({ parent_id: parentId, name, text, edit_token: token }),
  }).then((rows) => rows?.[0] || null)

export const changeLikes = (id, delta) =>
  request('/rest/v1/rpc/change_comment_likes', {
    method: 'POST',
    body: JSON.stringify({ p_id: id, p_delta: delta }),
  })

export const deleteComment = (id, token) =>
  request('/rest/v1/rpc/delete_comment', {
    method: 'POST',
    body: JSON.stringify({ p_id: id, p_token: token }),
  })
