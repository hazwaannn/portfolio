import { useEffect, useState } from 'react'

const FILES = {
  home: ['Hero.jsx', [
    '<section id="home" className="hero">',
    '  <h1>Hi, I\'m <span className="grad-text">{name}</span></h1>',
    '  <p className="role">{typing}</p>',
    '  <button onClick={() => goTo("projects")}>',
    '    Explore Projects',
    '  </button>',
    '</section>']],
  about: ['About.jsx', [
    '<Section id="about" title="About Me">',
    '  <Avatar className="rounded-3xl" />',
    '  {profile.about.map((p) => (',
    '    <motion.p variants={fadeUp}>{p}</motion.p>',
    '  ))}',
    '</Section>']],
  skills: ['Skills.jsx', [
    'const skills = ["HTML5", "CSS3", "React.js",',
    '  "Laravel", "MySQL", "Git"]',
    '',
    'skills.map(({ name, icon: Icon }) => (',
    '  <motion.div whileHover={{ y: -6 }}>',
    '    <Icon /> {name}',
    '  </motion.div>',
    '))']],
  projects: ['Projects.jsx', [
    '<div className="grid md:grid-cols-2">',
    '  {projects.map((p) => (',
    '    <article className="glass card">',
    '      <h3>{p.title}</h3>',
    '      <a href={p.demo}>Live Demo</a>',
    '      <a href={p.source}>Source Code</a>',
    '    </article>',
    '  ))}',
    '</div>']],
  certificates: ['Certificates.jsx', [
    'certificates.map((c) => (',
    '  <div className="glass">',
    '    <Award /> <h3>{c.title}</h3>',
    '    <button onClick={() => setSel(c)}>',
    '      View Certificate',
    '    </button>',
    '  </div>',
    '))']],
  contact: ['Contact.jsx', [
    'const submit = (e) => {',
    '  e.preventDefault()',
    '  const er = validate(values)',
    '  if (Object.keys(er).length) return',
    '  window.open(`mailto:${email}`)',
    '}']],
}

const hl = (line) => {
  const re = /(<\/?[A-Za-z][\w.]*|\/?>)|("[^"]*"|`[^`]*`)|\b(const|return|if|import|from|export)\b|(\{|\}|=>)|(\b\d+\b)/g
  const out = []; let last = 0, m, k = 0
  while ((m = re.exec(line))) {
    if (m.index > last) out.push(<span key={k++} className="text-[#c9d1e8]">{line.slice(last, m.index)}</span>)
    const c = m[1] ? '#7dd3fc' : m[2] ? '#86efac' : m[3] ? '#c4b5fd' : m[4] ? '#fbbf24' : '#f9a8d4'
    out.push(<span key={k++} style={{ color: c }}>{m[0]}</span>); last = m.index + m[0].length
  }
  if (last < line.length) out.push(<span key={k++} className="text-[#c9d1e8]">{line.slice(last)}</span>)
  return out
}

export default function CodeEditor({ section }) {
  const [file, lines] = FILES[section] || FILES.home
  const full = lines.join('\n')
  const [n, setN] = useState(0)
  useEffect(() => {
    setN(0)
    const t = setInterval(() => setN((x) => (x < full.length ? x + 2 : x)), 35)
    return () => clearInterval(t)
  }, [full])
  const shown = full.slice(0, n).split('\n')
  const tabs = ['index.html', 'App.css', file]
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0d1117] font-mono shadow-2xl" style={{ fontSize: 22 }}>
      <div className="flex items-center gap-2 bg-[#161b22] px-4 py-3">
        {['#ff5f57', '#febc2e', '#28c840'].map((c) => <i key={c} className="h-3.5 w-3.5 rounded-full" style={{ background: c }} />)}
        <span className="ml-4 text-sm text-muted">portfolio — Visual Studio Code</span>
      </div>
      <div className="flex min-h-0 flex-1">
        <aside className="w-56 shrink-0 border-r border-white/10 bg-[#0b0f16] p-3 text-sm text-muted">
          <p className="mb-2 text-[11px] tracking-widest">EXPLORER</p>
          {['src', ' sections', ' components', ' data', 'index.html', 'package.json'].map((f) => <p key={f} className="whitespace-pre py-0.5">{f.includes('.') ? '▫ ' : '▾ '}{f}</p>)}
        </aside>
        <div className="min-w-0 flex-1">
          <div className="flex bg-[#0b0f16] text-sm">{tabs.map((t) => <span key={t} className={`px-4 py-2 ${t === file ? 'border-t-2 border-violet bg-[#0d1117] text-white' : 'text-muted'}`}>{t}</span>)}</div>
          <pre className="p-4 leading-8">
            {shown.map((l, i) => (
              <div key={i} className="whitespace-pre"><span className="mr-5 inline-block w-6 select-none text-right text-[#4b5563]">{i + 1}</span>{hl(l)}{i === shown.length - 1 && <span className="animate-blink text-violet">▍</span>}</div>
            ))}
          </pre>
        </div>
      </div>
    </div>
  )
}
