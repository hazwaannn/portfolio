import { useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useGSAP } from '@gsap/react'
import { ArrowUpRight, Download, Play } from 'lucide-react'
import { FaGithub } from 'react-icons/fa'
import Section from '../components/Section'
import ProjectPreview from '../components/ProjectPreview'
import ProjectSimulator from '../components/ProjectSimulator'
import CursorFollow from '../enhance/CursorFollow'
import StoryProgress from '../enhance/StoryProgress'
import SpotlightCard from '../components/reactbits/SpotlightCard'
import TiltedCard from '../components/reactbits/TiltedCard'
import useTheme from '../hooks/useTheme'
import { gsap } from '../lib/smoothScroll'
import { projects } from '../data/config'
import { useI18n } from '../i18n/LanguageProvider'

function Row({ p, i, onSim }) {
  const ref = useRef(null)
  const [theme] = useTheme()
  const { t } = useI18n()
  const copy = t.projects.items[p.id] || {}
  const title = copy.title || p.title
  const category = t.projects.categories[p.category] || p.category
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [24, -24])
  const flip = i % 2 === 1
  return (
    <article ref={ref} data-project={i} className="grid grid-cols-1 items-center gap-6 md:grid-cols-12 md:gap-10">
      <motion.div style={{ y }} className={`group md:col-span-7 ${flip ? 'md:order-2' : ''}`}>
        <SpotlightCard
          className="!p-0 rounded-[1.5rem]"
          theme={theme}
          spotlightColor={theme === 'light' ? '#C2A46E' : '#D2B47A'}
          intensity={0.22}
          spotlightSize={320}
          softness={0.8}
          borderGlow={0.35}
          grain={theme === 'dark' ? 0.06 : 0}
          style={{
            // Kartu bergambar memakai dasar gelap senada screenshot, supaya
            // tidak ada sisa warna terang di sudut yang tidak tertutup gambar.
            '--spotlight-card-surface': p.image ? '#0C0C0E' : 'rgb(var(--panel) / 0.55)',
            '--spotlight-card-shadow': 'var(--shadow-card)',
          }}
        >
          <TiltedCard
            containerHeight="var(--project-card-h)"
            containerWidth="100%"
            imageHeight="100%"
            imageWidth="100%"
            rotateAmplitude={7}
            scaleOnHover={1.02}
            glare={0.18}
            shadow={0.22}
            parallax={0.6}
            gyroscope={false}
            intro={false}
            radius={24}
            className="project-media !w-full"
          >
            <div className={p.image ? 'relative h-full w-full' : 'grid h-full w-full place-items-center p-4'}>
              <CursorFollow className={p.image ? 'h-full w-full' : ''}>
                <ProjectPreview variant={p.variant} title={title} image={p.image} />
              </CursorFollow>
            </div>
          </TiltedCard>
        </SpotlightCard>
      </motion.div>
      <div className={`project-copy md:col-span-5 ${flip ? 'md:order-1' : ''}`}>
        <p className="label mb-3">{String(i + 1).padStart(2, '0')} — {category} — {p.year}</p>
        <h3 className="font-display text-3xl font-semibold tracking-tight md:text-5xl">{title}</h3>
        <p className="mt-4 text-muted">{copy.desc}</p>
        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-cyan">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
        <div className="mt-6 flex flex-wrap gap-3">
          {p.sim && (p.simUrl ? (
            <a className="btn-solid" href={p.simUrl} target="_blank" rel="noreferrer">
              <Play size={15} /> {t.projects.simCta}
            </a>
          ) : (
            <button type="button" className="btn-solid" onClick={() => onSim(p.sim)}>
              <Play size={15} /> {t.projects.simCta}
            </button>
          ))}
          {p.download && (
            <a className="btn-solid" href={p.download} download>
              <Download size={15} /> {t.projects.downloadCta}
            </a>
          )}
          {p.demo && <a className="btn-solid" href={p.demo} target="_blank" rel="noreferrer">{t.projects.liveCta} <ArrowUpRight size={15} /></a>}
          {p.source && <a className="btn-line" href={p.source} target="_blank" rel="noreferrer"><FaGithub /> {t.projects.sourceCta}</a>}
        </div>
        {p.sim && <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">{copy.simNote || t.projects.simNote}</p>}
        {p.download && <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">{copy.downloadNote || t.projects.downloadFallback}</p>}
      </div>
    </article>
  )
}

export default function Projects() {
  const root = useRef(null)
  const [sim, setSim] = useState(null)
  const { t } = useI18n()
  const project = projects.find((p) => p.sim === sim)

  useGSAP(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    gsap.utils.toArray('.project-copy', root.current).forEach((copy) => {
      gsap.from([...copy.children], {
        y: 22,
        opacity: 0,
        duration: 0.8,
        stagger: 0.06,
        ease: 'power3.out',
        scrollTrigger: { trigger: copy, start: 'top 82%', once: true },
      })
    })
  }, { scope: root })

  return (
    <Section id="projects" index="03" title={t.projects.title} kicker={t.projects.kicker}>
      <div ref={root}>
        <StoryProgress count={projects.length} rootRef={root} />
        <div className="space-y-14 md:space-y-32">{projects.map((p, i) => <Row key={p.title} p={p} i={i} onSim={setSim} />)}</div>
      </div>
      <ProjectSimulator demo={sim} title={project ? t.projects.items[project.id]?.title : undefined} source={project?.source} onClose={() => setSim(null)} />
    </Section>
  )
}
