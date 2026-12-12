import { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Hero from './sections/Hero'
import About from './sections/About'
import Stack from './sections/Stack'
import Projects from './sections/Projects'
import Certificates from './sections/Certificates'
import Contact from './sections/Contact'
import Marquee from './enhance/Marquee'
import Divider from './enhance/Divider'
import DecorLayer from './enhance/DecorLayer'
import Backdrop from './enhance/Backdrop'
import CustomCursor from './enhance/CustomCursor'
import Loader from './enhance/Loader'
import { initSmoothScroll, setScrollLocked } from './lib/smoothScroll'
import { goTo } from './utils'

export default function Portfolio() {
  const [ready, setReady] = useState(false)
  useEffect(() => initSmoothScroll(), [])
  useEffect(() => setScrollLocked(!ready), [ready])
  useEffect(() => { // mode showcase: parent mengirim {type:'goto', id}
    const h = (e) => e.data?.type === 'goto' && goTo(e.data.id)
    addEventListener('message', h); return () => removeEventListener('message', h)
  }, [])
  return (
    <>
      <Loader onDone={() => setReady(true)} />
      <Backdrop />
      <DecorLayer />
      <CustomCursor />
      <Navbar />
      <main className="relative z-10 pb-[calc(5.75rem+env(safe-area-inset-bottom))] md:pb-16">
        <Hero key={ready ? 'ready' : 'loading'} />
        <Marquee />
        <About />
        <Divider align="left" />
        <Stack />
        <Projects />
        <Divider />
        <Certificates />
        <Marquee dir={-1} outline />
        <Contact />
      </main>
    </>
  )
}
