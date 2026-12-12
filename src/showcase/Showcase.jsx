import { useEffect, useRef, useState } from 'react'
import CodeEditor from './CodeEditor'
import useTheme from '../hooks/useTheme'

// Alur ±60 detik: [section, durasi ms]
const TIMELINE = [['home', 8000], ['about', 7000], ['skills', 8000], ['projects', 10000], ['certificates', 8000], ['contact', 9000], ['home', 10000]]
const SRC = '?embed=1'
const DOODLES = ['{ }', '</>', '=>', '( )', ';', '[]', '#', '&&', '01', '*']

export default function Showcase() {
  const [scale, setScale] = useState(1)
  const [step, setStep] = useState(0)
  const [play, setPlay] = useState(true)
  const desk = useRef(null), phone = useRef(null)
  const [theme, toggleTheme] = useTheme()
  useEffect(() => { [desk, phone].forEach((r) => r.current?.contentWindow?.postMessage({ type: 'theme', value: theme }, '*')) }, [theme])

  useEffect(() => {
    const fit = () => setScale(Math.min(innerWidth / 1080, innerHeight / 1920))
    fit(); addEventListener('resize', fit); return () => removeEventListener('resize', fit)
  }, [])

  const section = TIMELINE[step][0]
  useEffect(() => {
    const send = () => [desk, phone].forEach((r) => r.current?.contentWindow?.postMessage({ type: 'goto', id: section }, '*'))
    const t = setTimeout(send, 400)
    return () => clearTimeout(t)
  }, [section, step])

  useEffect(() => {
    if (!play) return
    const t = setTimeout(() => setStep((s) => (s + 1) % TIMELINE.length), TIMELINE[step][1])
    return () => clearTimeout(t)
  }, [step, play])

  return (
    <div className="fixed inset-0 flex items-center justify-center overflow-hidden bg-[#050711]">
      <div id="stage" className="relative shrink-0 overflow-hidden" style={{ width: 1080, height: 1920, transform: `scale(${scale})`, background: theme === 'dark' ? 'radial-gradient(circle at 20% 10%, #1A1915 0%, #0E0E0D 50%, #0A0A0A 100%)' : 'radial-gradient(circle at 20% 10%, #FCFBF9 0%, #F1EFEA 60%, #E7E4DD 100%)' }}>
        {Array.from({ length: 34 }).map((_, i) => (
          <span key={i} className="absolute animate-float font-mono text-fg/10" style={{ left: `${(i * 37) % 96}%`, top: `${(i * 59) % 96}%`, fontSize: 28 + (i % 4) * 14, animationDelay: `${i % 6}s` }}>{i % 5 === 0 ? '✦' : DOODLES[i % DOODLES.length]}</span>
        ))}
        <div className="absolute -left-40 top-40 h-[500px] w-[500px] rounded-full bg-violet/20 blur-[140px]" />
        <div className="absolute -right-40 bottom-40 h-[500px] w-[500px] rounded-full bg-blue/15 blur-[140px]" />

        <div className="absolute left-[50px] top-[60px]" style={{ width: 980, height: 500 }}><CodeEditor section={section} /></div>

        <div className="absolute left-[50px] overflow-hidden rounded-2xl border border-white/10 bg-panel shadow-2xl" style={{ top: 600, width: 980, height: 540 }}>
          <div className="flex h-9 items-center gap-2 bg-[#161b22] px-4">
            {['#ff5f57', '#febc2e', '#28c840'].map((c) => <i key={c} className="h-3 w-3 rounded-full" style={{ background: c }} />)}
            <span className="mx-auto rounded-md bg-black/30 px-10 py-0.5 text-xs text-muted">localhost:5173</span>
          </div>
          <div style={{ width: 1100, height: 566, transform: 'scale(0.8909)', transformOrigin: 'top left' }}>
            <iframe ref={desk} title="Desktop preview" src={SRC} width="1100" height="566" className="border-0" />
          </div>
        </div>

        <div className="absolute left-1/2 -translate-x-1/2 rounded-[56px] border-[3px] border-[#2C2B27] bg-black p-3 shadow-[0_30px_80px_rgba(0,0,0,0.42)]" style={{ top: 1180, width: 390, height: 710 }}>
          <div className="absolute left-1/2 top-4 z-10 h-6 w-24 -translate-x-1/2 rounded-full bg-black" />
          <div className="overflow-hidden rounded-[44px]" style={{ width: 360, height: 680 }}>
            <div style={{ width: 390, height: 738, transform: 'scale(0.923)', transformOrigin: 'top left' }}>
              <iframe ref={phone} title="Phone preview" src={SRC} width="390" height="738" className="border-0" />
            </div>
          </div>
        </div>
      </div>
      <button onClick={toggleTheme} className="fixed bottom-3 right-20 rounded-lg bg-fg/10 px-3 py-1 text-xs text-fg/70 opacity-40 hover:opacity-100">Theme</button>
      <button onClick={() => setPlay(!play)} className="fixed bottom-3 right-3 rounded-lg bg-fg/10 px-3 py-1 text-xs text-fg/70 opacity-40 hover:opacity-100">{play ? 'Pause' : 'Play'}</button>
    </div>
  )
}
