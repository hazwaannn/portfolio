import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeftRight,
  BookOpen,
  Check,
  LayoutDashboard,
  Plus,
  Search,
  Undo2,
  Users,
  X,
} from 'lucide-react'
import { useI18n } from '../../i18n/LanguageProvider'

const CATEGORIES = ['Fiksi', 'Sains dan Teknologi', 'Sejarah', 'Pendidikan', 'Biografi', 'Budaya dan Sosial']
const CAT_COLOR = {
  Fiksi: '#B45309',
  'Sains dan Teknologi': '#0F766E',
  Sejarah: '#7C2D12',
  Pendidikan: '#1D4ED8',
  Biografi: '#9D174D',
  'Budaya dan Sosial': '#4D7C0F',
}

const BOOKS = [
  ['BK-001', 'Laskar Pelangi', 'Andrea Hirata', 'Bentang Pustaka', 2005, 'Fiksi', 0],
  ['BK-002', 'Bumi Manusia', 'Pramoedya Ananta Toer', 'Lentera Dipantara', 1980, 'Fiksi', 3],
  ['BK-003', 'Negeri 5 Menara', 'Ahmad Fuadi', 'Gramedia Pustaka Utama', 2009, 'Fiksi', 4],
  ['BK-004', 'Laut Bercerita', 'Leila S. Chudori', 'Kepustakaan Populer Gramedia', 2017, 'Fiksi', 2],
  ['BK-005', 'Sapiens: Riwayat Singkat Umat Manusia', 'Yuval Noah Harari', 'Kepustakaan Populer Gramedia', 2017, 'Sejarah', 3],
  ['BK-006', 'Sejarah Indonesia Modern 1200-2008', 'M.C. Ricklefs', 'Serambi', 2008, 'Sejarah', 2],
  ['BK-007', 'Kosmos', 'Carl Sagan', 'Gramedia Pustaka Utama', 2013, 'Sains dan Teknologi', 2],
  ['BK-008', 'Sejarah Singkat Waktu', 'Stephen Hawking', 'Gramedia Pustaka Utama', 2018, 'Sains dan Teknologi', 3],
  ['BK-009', 'Algoritma dan Pemrograman', 'Rinaldi Munir', 'Informatika', 2016, 'Sains dan Teknologi', 3],
  ['BK-010', 'Basis Data', 'Fathansyah', 'Informatika', 2018, 'Sains dan Teknologi', 2],
  ['BK-011', 'Matematika SMA Kelas X', 'Kemendikbud', 'Kemendikbud', 2021, 'Pendidikan', 4],
  ['BK-012', 'Bahasa Indonesia SMA Kelas XI', 'Kemendikbud', 'Kemendikbud', 2022, 'Pendidikan', 5],
  ['BK-013', 'Habibie dan Ainun', 'B.J. Habibie', 'THC Mandiri', 2010, 'Biografi', 2],
  ['BK-014', 'Habis Gelap Terbitlah Terang', 'R.A. Kartini', 'Balai Pustaka', 2017, 'Biografi', 3],
  ['BK-015', 'Soe Hok Gie: Catatan Seorang Demonstran', 'Soe Hok Gie', 'LP3ES', 1983, 'Biografi', 2],
  ['BK-016', 'Pengantar Ilmu Antropologi', 'Koentjaraningrat', 'Rineka Cipta', 2009, 'Budaya dan Sosial', 3],
].map(([kode, judul, penulis, penerbit, tahun, kategori, stok]) => ({ kode, judul, penulis, penerbit, tahun, kategori, stok }))

const MEMBERS = [
  ['2425001', 'Aulia Rahma', 'X IPA 1', 'aktif'],
  ['2425002', 'Budi Santoso', 'X IPA 2', 'aktif'],
  ['2425003', 'Citra Lestari', 'XI IPS 1', 'aktif'],
  ['2425004', 'Dimas Pratama', 'XI IPA 1', 'aktif'],
  ['2425005', 'Eka Putri Wulandari', 'XI IPS 2', 'aktif'],
  ['2425006', 'Fajar Nugroho', 'XII IPA 1', 'aktif'],
  ['2425007', 'Gita Maharani', 'XII IPS 1', 'aktif'],
  ['2425008', 'Hendra Kurniawan', 'XII IPA 2', 'aktif'],
  ['2425009', 'Indah Permatasari', 'X IPS 1', 'nonaktif'],
].map(([nis, nama, kelas, status]) => ({ nis, nama, kelas, status }))

const LAMA_PINJAM = 7
const DENDA_PER_HARI = 1000
const MAKS_PINJAMAN = 3

const day = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const addDays = (d, n) => {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}
const diffDays = (a, b) => Math.round((day(b) - day(a)) / 86400000)
const fmtDate = (d, locale = 'id-ID') => d.toLocaleDateString(locale, { day: '2-digit', month: 'short', year: 'numeric' })
const rupiah = (n) => `Rp${n.toLocaleString('id-ID')}`

// Data awal mengikuti PeminjamanSeeder (tanggal relatif ke hari ini).
const seedLoans = (today) =>
  [
    [1, '2425002', 'BK-001', -3, null, 0],
    [2, '2425003', 'BK-001', -5, null, 0],
    [3, '2425004', 'BK-005', -14, null, 0],
    [4, '2425001', 'BK-002', -20, -14, 0],
    [5, '2425005', 'BK-003', -25, -15, 3000],
    [6, '2425004', 'BK-010', -4, null, 0],
    [7, '2425004', 'BK-009', -2, null, 0],
    [8, '2425006', 'BK-013', -10, -3, 0],
    [9, '2425008', 'BK-011', -9, null, 0],
  ].map(([id, nis, kode, pinjam, kembali, denda]) => {
    const tanggalPinjam = addDays(today, pinjam)
    return {
      id,
      nis,
      kode,
      pinjam: tanggalPinjam,
      jatuhTempo: addDays(tanggalPinjam, LAMA_PINJAM),
      kembali: kembali === null ? null : addDays(today, kembali),
      denda,
    }
  })

function Cover({ book, className = 'h-10 w-10' }) {
  const color = CAT_COLOR[book.kategori] || '#57534E'
  return (
    <span
      className={`relative grid shrink-0 place-items-center overflow-hidden rounded-lg text-white ${className}`}
      style={{ background: `linear-gradient(145deg, ${color}, #1C1917)` }}
      aria-hidden
    >
      <span className="absolute inset-y-0 left-0 w-1 bg-white/25" />
      <BookOpen size={14} />
    </span>
  )
}

export default function PerpustakaanDemo() {
  const { t, lang, fill } = useI18n()
  const d = t.demos.perpustakaan
  const locale = lang === 'en' ? 'en-GB' : 'id-ID'
  const today = useMemo(() => day(), [])
  const [books, setBooks] = useState(BOOKS)
  const [loans, setLoans] = useState(() => seedLoans(today))
  const [view, setView] = useState('dashboard')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Semua')
  const [loanFilter, setLoanFilter] = useState('aktif')
  const [borrow, setBorrow] = useState(null)
  const [notice, setNotice] = useState(null)

  const activeLoans = loans.filter((l) => !l.kembali)
  const lateLoans = activeLoans.filter((l) => diffDays(l.jatuhTempo, today) > 0)
  const notify = (text, tone = 'success') => setNotice({ text, tone })
  const activeCount = (nis) => activeLoans.filter((l) => l.nis === nis).length
  const bookOf = (kode) => books.find((b) => b.kode === kode)
  const memberOf = (nis) => MEMBERS.find((m) => m.nis === nis)

  const filteredBooks = books.filter((b) => {
    const q = query.trim().toLowerCase()
    return (category === 'Semua' || b.kategori === category) && `${b.judul} ${b.penulis} ${b.kode}`.toLowerCase().includes(q)
  })

  const shownLoans = loans.filter((l) => {
    if (loanFilter === 'aktif') return !l.kembali
    if (loanFilter === 'terlambat') return !l.kembali && diffDays(l.jatuhTempo, today) > 0
    if (loanFilter === 'selesai') return !!l.kembali
    return true
  })

  const openBorrow = (kode = '', nis = '') => setBorrow({ kode, nis })

  const submitBorrow = (e) => {
    e.preventDefault()
    const member = memberOf(borrow.nis)
    const book = bookOf(borrow.kode)
    if (!member) return notify(d.notices.pickMember, 'error')
    if (member.status !== 'aktif') return notify(fill(d.notices.inactive, { name: member.nama }), 'error')
    if (!book) return notify(d.notices.pickBook, 'error')
    if (book.stok < 1) return notify(fill(d.notices.outOfStock, { title: book.judul }), 'error')
    if (activeCount(member.nis) >= MAKS_PINJAMAN) return notify(fill(d.notices.maxLoans, { name: member.nama, n: MAKS_PINJAMAN }), 'error')
    if (loans.some((l) => !l.kembali && l.nis === member.nis && l.kode === book.kode)) {
      return notify(fill(d.notices.sameBook, { name: member.nama }), 'error')
    }

    const id = Math.max(0, ...loans.map((l) => l.id)) + 1
    setLoans([
      { id, nis: member.nis, kode: book.kode, pinjam: today, jatuhTempo: addDays(today, LAMA_PINJAM), kembali: null, denda: 0 },
      ...loans,
    ])
    setBooks((list) => list.map((b) => (b.kode === book.kode ? { ...b, stok: b.stok - 1 } : b)))
    setBorrow(null)
    notify(fill(d.notices.borrowed, { title: book.judul, name: member.nama }))
  }

  const returnLoan = (loan) => {
    const book = bookOf(loan.kode)
    const late = Math.max(0, diffDays(loan.jatuhTempo, today))
    const denda = late * DENDA_PER_HARI
    setLoans((list) => list.map((l) => (l.id === loan.id ? { ...l, kembali: today, denda } : l)))
    setBooks((list) => list.map((b) => (b.kode === loan.kode ? { ...b, stok: b.stok + 1 } : b)))
    notify(
      denda
        ? fill(d.notices.returnedLate, { title: book.judul, days: late, fine: rupiah(denda) })
        : fill(d.notices.returnedOnTime, { title: book.judul }),
      denda ? 'warn' : 'success',
    )
  }

  const TABS = [
    { id: 'dashboard', label: d.tabs.dashboard, icon: LayoutDashboard },
    { id: 'buku', label: d.tabs.books, icon: BookOpen },
    { id: 'anggota', label: d.tabs.members, icon: Users },
    { id: 'peminjaman', label: d.tabs.loans, icon: ArrowLeftRight },
  ]

  const Badge = ({ children, tone = 'neutral' }) => {
    const tones = {
      neutral: 'bg-[#F5F1E8] text-[#6B6459] border-[#E4DCCC]',
      success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      warn: 'bg-amber-50 text-amber-700 border-amber-200',
      danger: 'bg-rose-50 text-rose-700 border-rose-200',
      info: 'bg-sky-50 text-sky-700 border-sky-200',
    }
    return <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${tones[tone]}`}>{children}</span>
  }

  const Stat = ({ label, value, note, tone }) => (
    <div className="min-w-0 rounded-xl border border-[#E5DED2] bg-white p-3">
      <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#8A8174]">{label}</p>
      <p className="mt-1 font-display text-2xl font-semibold tracking-tight text-[#241F19]">{value}</p>
      <p className={`mt-0.5 text-[10px] ${tone || 'text-[#8A8174]'}`}>{note}</p>
    </div>
  )

  return (
    <div className="relative min-h-[560px] bg-[#F3F1EC] font-sans text-[#221E19]">
      <header className="flex items-center justify-between gap-3 border-b border-[#E3DCCF] bg-white/80 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#7A5B2E] text-white">
            <BookOpen size={17} />
          </span>
          <div className="min-w-0">
            <p className="truncate font-display text-[15px] font-semibold leading-tight tracking-tight">{t.projects.items.perpustakaan.title}</p>
            <p className="truncate text-[10px] text-[#8A8174]">{d.header.subtitle}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden rounded-full border border-[#E4DCCC] bg-[#F8F5EE] px-2.5 py-1 text-[10px] text-[#6B6459] sm:inline">petugas@sekolah.test</span>
          <span className="rounded-full bg-[#221E19] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[#F3F1EC]">{d.header.demo}</span>
        </div>
      </header>

      <div className="md:flex">
        <aside className="hidden w-44 shrink-0 border-r border-[#E3DCCF] bg-[#EFECE5] p-2.5 md:block">
          <nav className="space-y-1">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setView(id)}
                className={`flex min-h-[40px] w-full items-center gap-2 rounded-lg px-3 text-left text-[12px] font-medium transition ${
                  view === id ? 'bg-white text-[#221E19] shadow-sm' : 'text-[#6B6459] hover:bg-white/60'
                }`}
              >
                <Icon size={15} className={view === id ? 'text-[#7A5B2E]' : 'text-[#9A9183]'} />
                {label}
              </button>
            ))}
          </nav>
          <div className="mt-4 rounded-xl border border-[#E3DCCF] bg-[#F8F5EE] p-3">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#9A9183]">{d.rules.title}</p>
            <p className="mt-1 text-[10px] leading-relaxed text-[#6B6459]">{d.rules.text}</p>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="flex gap-1 overflow-x-auto border-b border-[#E3DCCF] bg-[#F8F5EE] px-3 py-2 md:hidden">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setView(id)}
                className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg px-3 text-[11px] font-medium ${
                  view === id ? 'bg-white text-[#221E19] shadow-sm' : 'text-[#6B6459]'
                }`}
              >
                <Icon size={13} /> {label}
              </button>
            ))}
          </div>

          <main className="p-4 sm:p-6">
            {notice && (
              <div
                className={`mb-4 flex items-start justify-between gap-3 rounded-xl border p-3 text-[11px] ${
                  notice.tone === 'error'
                    ? 'border-rose-200 bg-rose-50 text-rose-800'
                    : notice.tone === 'warn'
                      ? 'border-amber-200 bg-amber-50 text-amber-900'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                }`}
              >
                <span className="flex items-start gap-2">
                  {notice.tone === 'error' ? <AlertTriangle size={14} className="mt-0.5 shrink-0" /> : <Check size={14} className="mt-0.5 shrink-0" />}
                  {notice.text}
                </span>
                <button type="button" onClick={() => setNotice(null)} aria-label={d.notices.close} className="shrink-0 opacity-60 hover:opacity-100">
                  <X size={14} />
                </button>
              </div>
            )}

            {borrow && (
              <form onSubmit={submitBorrow} className="mb-4 rounded-xl border border-[#DCD3C3] bg-white p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-[12px] font-semibold">{d.borrow.title}</p>
                  <button type="button" onClick={() => setBorrow(null)} aria-label={d.borrow.cancel} className="text-[#8A8174] hover:text-[#221E19]"><X size={15} /></button>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2 [&>*]:min-w-0">
                  <label className="min-w-0 text-[10px] font-medium text-[#6B6459]">
                    {d.borrow.member}
                    <select
                      value={borrow.nis}
                      onChange={(e) => setBorrow({ ...borrow, nis: e.target.value })}
                      className="mt-1 h-10 w-full rounded-lg border border-[#DCD3C3] bg-[#FBF9F5] px-2.5 text-[12px] text-[#221E19] outline-none focus:border-[#7A5B2E]"
                    >
                      <option value="">{d.borrow.pickMember}</option>
                      {MEMBERS.map((m) => (
                        <option key={m.nis} value={m.nis}>{m.nis} — {m.nama} ({m.status === 'aktif' ? d.membersView.active : d.membersView.inactive})</option>
                      ))}
                    </select>
                  </label>
                  <label className="min-w-0 text-[10px] font-medium text-[#6B6459]">
                    {d.borrow.book}
                    <select
                      value={borrow.kode}
                      onChange={(e) => setBorrow({ ...borrow, kode: e.target.value })}
                      className="mt-1 h-10 w-full rounded-lg border border-[#DCD3C3] bg-[#FBF9F5] px-2.5 text-[12px] text-[#221E19] outline-none focus:border-[#7A5B2E]"
                    >
                      <option value="">{d.borrow.pickBook}</option>
                      {books.map((b) => (
                        <option key={b.kode} value={b.kode}>{b.kode} — {b.judul} ({fill(d.booksView.stock, { n: b.stok })})</option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <p className="text-[10px] text-[#8A8174]">{d.borrow.dueHint}</p>
                  <button type="submit" className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#221E19] px-3.5 text-[11px] font-medium text-[#F8F5EE] transition active:scale-95">
                    <Plus size={14} /> {d.borrow.save}
                  </button>
                </div>
              </form>
            )}

            {view === 'dashboard' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg font-semibold tracking-tight">{d.dashboard.title}</h3>
                    <p className="text-[11px] text-[#8A8174]">{today.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
                  </div>
                  <button type="button" onClick={() => openBorrow()} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#7A5B2E] px-3.5 text-[11px] font-medium text-white transition active:scale-95">
                    <Plus size={14} /> {d.dashboard.newLoan}
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 [&>*]:min-w-0">
                  <Stat label={d.dashboard.books} value={books.length} note={d.dashboard.booksNote} />
                  <Stat label={d.dashboard.members} value={MEMBERS.length} note={fill(d.dashboard.membersNote, { n: MEMBERS.filter((m) => m.status === 'aktif').length })} />
                  <Stat label={d.dashboard.onLoan} value={activeLoans.length} note={d.dashboard.onLoanNote} tone="text-sky-700" />
                  <Stat label={d.dashboard.overdue} value={lateLoans.length} note={d.dashboard.overdueNote} tone={lateLoans.length ? 'text-amber-700' : 'text-emerald-700'} />
                </div>

                <div className="grid gap-3 lg:grid-cols-2 [&>*]:min-w-0">
                  <section className="rounded-xl border border-[#E5DED2] bg-white p-3.5">
                    <div className="mb-2 flex items-center justify-between">
                      <h4 className="text-[12px] font-semibold">{d.dashboard.activeLoans}</h4>
                      <button type="button" onClick={() => setView('peminjaman')} className="text-[10px] font-medium text-[#7A5B2E] hover:underline">{d.dashboard.viewAll}</button>
                    </div>
                    <div className="space-y-1">
                      {activeLoans.slice(0, 4).map((l) => {
                        const late = diffDays(l.jatuhTempo, today)
                        return (
                          <div key={l.id} className="flex items-center gap-2 rounded-lg px-1 py-1.5">
                            <Cover book={bookOf(l.kode)} className="h-8 w-8" />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[11px] font-medium">{bookOf(l.kode).judul}</p>
                              <p className="truncate text-[10px] text-[#8A8174]">{memberOf(l.nis).nama}</p>
                            </div>
                            {late > 0 ? <Badge tone="warn">{fill(d.dashboard.days, { n: late })}</Badge> : <Badge>{d.dashboard.onTime}</Badge>}
                          </div>
                        )
                      })}
                    </div>
                  </section>

                  <section className="rounded-xl border border-[#E5DED2] bg-white p-3.5">
                    <div className="mb-2 flex items-center justify-between">
                      <h4 className="text-[12px] font-semibold">{d.dashboard.lowStock}</h4>
                      <Badge tone="info">{fill(d.dashboard.bookCount, { n: books.filter((b) => b.stok <= 1).length })}</Badge>
                    </div>
                    <div className="space-y-1">
                      {books.filter((b) => b.stok <= 1).map((b) => (
                        <div key={b.kode} className="flex items-center gap-2 rounded-lg px-1 py-1.5">
                          <Cover book={b} className="h-8 w-8" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[11px] font-medium">{b.judul}</p>
                            <p className="text-[10px] text-[#8A8174]">{b.kode} · {d.categories[b.kategori] || b.kategori}</p>
                          </div>
                          <Badge tone={b.stok === 0 ? 'danger' : 'warn'}>{b.stok === 0 ? d.dashboard.out : fill(d.dashboard.left, { n: b.stok })}</Badge>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              </div>
            )}

            {view === 'buku' && (
              <div>
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg font-semibold tracking-tight">{d.booksView.title}</h3>
                    <p className="text-[11px] text-[#8A8174]">{fill(d.booksView.count, { shown: filteredBooks.length, total: books.length })}</p>
                  </div>
                  <button type="button" onClick={() => openBorrow()} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#221E19] px-3 text-[11px] font-medium text-[#F8F5EE] transition active:scale-95">
                    <Plus size={14} /> {d.booksView.lend}
                  </button>
                </div>
                <label className="relative mt-3 block max-w-sm">
                  <Search size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#9A9183]" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={d.booksView.search}
                    aria-label={d.booksView.searchAria}
                    className="h-10 w-full rounded-lg border border-[#DCD3C3] bg-white pl-8 pr-3 text-[12px] outline-none placeholder:text-[#A8A093] focus:border-[#7A5B2E]"
                  />
                </label>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {['Semua', ...CATEGORIES].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCategory(c)}
                      className={`rounded-full border px-2.5 py-1 text-[10px] font-medium transition ${
                        category === c ? 'border-[#221E19] bg-[#221E19] text-[#F8F5EE]' : 'border-[#E0D8CA] bg-white text-[#6B6459] hover:border-[#B8AD9A]'
                      }`}
                    >
                      {c === 'Semua' ? d.booksView.all : (d.categories[c] || c)}
                    </button>
                  ))}
                </div>
                <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3 [&>*]:min-w-0">
                  {filteredBooks.map((b) => (
                    <div key={b.kode} className="flex items-center gap-2.5 rounded-xl border border-[#E5DED2] bg-white p-2.5">
                      <Cover book={b} className="h-12 w-10 rounded-md" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12px] font-semibold">{b.judul}</p>
                        <p className="truncate text-[10px] text-[#8A8174]">{b.penulis} · {b.tahun}</p>
                        <div className="mt-1 flex items-center gap-1.5">
                          <Badge tone={b.stok === 0 ? 'danger' : b.stok <= 1 ? 'warn' : 'success'}>{b.stok === 0 ? d.dashboard.out : fill(d.booksView.stock, { n: b.stok })}</Badge>
                          <span className="truncate text-[9px] text-[#A8A093]">{d.categories[b.kategori] || b.kategori}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={b.stok === 0}
                        onClick={() => openBorrow(b.kode)}
                        className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-[#DCD3C3] text-[#6B6459] transition enabled:hover:border-[#7A5B2E] enabled:hover:text-[#7A5B2E] disabled:opacity-35"
                        aria-label={fill(d.booksView.lendAria, { title: b.judul })}
                      >
                        <Plus size={15} />
                      </button>
                    </div>
                  ))}
                </div>
                {!filteredBooks.length && <p className="mt-6 text-center text-[11px] text-[#8A8174]">{d.booksView.empty}</p>}
              </div>
            )}

            {view === 'anggota' && (
              <div>
                <h3 className="font-display text-lg font-semibold tracking-tight">{d.membersView.title}</h3>
                <p className="text-[11px] text-[#8A8174]">{fill(d.membersView.summary, { total: MEMBERS.length, active: MEMBERS.filter((m) => m.status === 'aktif').length })}</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3 [&>*]:min-w-0">
                  {MEMBERS.map((m) => {
                    const count = activeCount(m.nis)
                    return (
                      <div key={m.nis} className="rounded-xl border border-[#E5DED2] bg-white p-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-[12px] font-semibold">{m.nama}</p>
                            <p className="text-[10px] text-[#8A8174]">{m.nis} · {m.kelas}</p>
                          </div>
                          <Badge tone={m.status === 'aktif' ? 'success' : 'danger'}>{m.status === 'aktif' ? d.membersView.active : d.membersView.inactive}</Badge>
                        </div>
                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <span className={`text-[10px] ${count >= MAKS_PINJAMAN ? 'font-medium text-amber-700' : 'text-[#8A8174]'}`}>
                            {fill(d.membersView.loans, { n: count, max: MAKS_PINJAMAN })}
                          </span>
                          <button
                            type="button"
                            disabled={m.status !== 'aktif' || count >= MAKS_PINJAMAN}
                            onClick={() => openBorrow('', m.nis)}
                            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[#DCD3C3] px-2.5 text-[10px] font-medium text-[#6B6459] transition enabled:hover:border-[#7A5B2E] enabled:hover:text-[#7A5B2E] disabled:opacity-35"
                          >
                            <Plus size={12} /> {d.membersView.lend}
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {view === 'peminjaman' && (
              <div>
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg font-semibold tracking-tight">{d.loansView.title}</h3>
                    <p className="text-[11px] text-[#8A8174]">{fill(d.loansView.summary, { active: activeLoans.length, late: lateLoans.length })}</p>
                  </div>
                  <button type="button" onClick={() => openBorrow()} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#7A5B2E] px-3 text-[11px] font-medium text-white transition active:scale-95">
                    <Plus size={14} /> {d.loansView.newLoan}
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {[['aktif', d.loansView.active], ['terlambat', d.loansView.late], ['selesai', d.loansView.done], ['semua', d.loansView.all]].map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setLoanFilter(id)}
                      className={`rounded-full border px-2.5 py-1 text-[10px] font-medium transition ${
                        loanFilter === id ? 'border-[#221E19] bg-[#221E19] text-[#F8F5EE]' : 'border-[#E0D8CA] bg-white text-[#6B6459]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div className="mt-3 space-y-2">
                  {shownLoans.map((l) => {
                    const book = bookOf(l.kode)
                    const member = memberOf(l.nis)
                    const late = l.kembali ? 0 : Math.max(0, diffDays(l.jatuhTempo, today))
                    const fine = l.kembali ? l.denda : late * DENDA_PER_HARI
                    return (
                      <div key={l.id} className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[#E5DED2] bg-white p-2.5">
                        <Cover book={book} className="h-10 w-10" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[12px] font-semibold">{book.judul}</p>
                          <p className="truncate text-[10px] text-[#8A8174]">{member.nama} · {member.kelas}</p>
                          <p className="mt-0.5 font-mono text-[9px] text-[#A8A093]">
                            {fmtDate(l.pinjam, locale)} → {fmtDate(l.jatuhTempo, locale)}
                          </p>
                        </div>
                        <div className="flex shrink-0 flex-col items-end gap-1">
                          {l.kembali ? <Badge tone="neutral">{d.loansView.completed}</Badge> : late > 0 ? <Badge tone="warn">{fill(d.loansView.overdue, { n: late })}</Badge> : <Badge tone="info">{d.loansView.borrowed}</Badge>}
                          {fine > 0 && <span className="font-mono text-[9px] text-amber-700">{fill(d.loansView.fine, { amount: rupiah(fine) })}</span>}
                        </div>
                        {!l.kembali && (
                          <button
                            type="button"
                            onClick={() => returnLoan(l)}
                            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[#DCD3C3] px-2.5 text-[10px] font-medium text-[#6B6459] transition hover:border-emerald-500 hover:text-emerald-700"
                          >
                            <Undo2 size={12} /> {d.loansView.return}
                          </button>
                        )}
                      </div>
                    )
                  })}
                  {!shownLoans.length && <p className="rounded-xl border border-dashed border-[#DCD3C3] bg-white/50 p-6 text-center text-[11px] text-[#8A8174]">{d.loansView.empty}</p>}
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}
