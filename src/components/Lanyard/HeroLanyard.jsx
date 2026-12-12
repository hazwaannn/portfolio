import { lazy, Suspense, useEffect, useState } from 'react'
import { profile } from '../../data/config'
import { asset } from '../../lib/asset'

// Three.js dipisah dari bundle utama: hero tetap tampil lebih cepat.
const Lanyard = lazy(() => import('./Lanyard'))

// Tekstur kartu mengikuti FACE_WIDTH (1024) pada komponen Lanyard resmi React Bits.
// Depan: foto profil penuh. Belakang: QR GitHub lokal hasil ekstraksi dari PDF user.
const FACE_W = 1024
const FACE_H = 1440
const QR_SRC = asset('/assets/lanyard/github-qr.png')

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null)
      return
    }
    const image = new Image()
    image.decoding = 'async'
    image.onload = () => resolve(image)
    image.onerror = () => resolve(null)
    image.src = src
  })
}

function makeFace(image) {
  const canvas = document.createElement('canvas')
  canvas.width = FACE_W
  canvas.height = FACE_H
  const ctx = canvas.getContext('2d')
  if (!ctx) return undefined

  if (image) {
    const scale = Math.max(FACE_W / image.width, FACE_H / image.height)
    const width = image.width * scale
    const height = image.height * scale
    ctx.drawImage(image, (FACE_W - width) / 2, (FACE_H - height) / 2, width, height)
  } else {
    const fallback = ctx.createLinearGradient(0, 0, FACE_W, FACE_H)
    fallback.addColorStop(0, '#1C1B18')
    fallback.addColorStop(1, '#0E0E0D')
    ctx.fillStyle = fallback
    ctx.fillRect(0, 0, FACE_W, FACE_H)
  }

  return canvas.toDataURL('image/png')
}

function makeQrFace(image) {
  const canvas = document.createElement('canvas')
  canvas.width = FACE_W
  canvas.height = FACE_H
  const ctx = canvas.getContext('2d')
  if (!ctx) return undefined

  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, FACE_W, FACE_H)

  if (image) {
    const padding = 64
    const size = FACE_W - padding * 2
    ctx.drawImage(image, padding, (FACE_H - size) / 2, size, size)
  }

  return canvas.toDataURL('image/png')
}

function CardFallback() {
  return (
    <div className="grid h-full w-full place-items-center" aria-hidden>
      <div className="relative h-[62%] w-[42%] overflow-hidden rounded-[1.4rem] border border-line/15 bg-gradient-to-br from-panel to-card shadow-2xl shadow-violet/10">
        <div className="absolute inset-0 opacity-40 grain" />
        <div className="relative grid h-full place-items-center font-display text-5xl font-bold tracking-tighter text-fg/80">
          {profile.initials}<span className="text-violet">.</span>
        </div>
      </div>
    </div>
  )
}

export default function HeroLanyard() {
  const [faces, setFaces] = useState({ front: undefined, back: undefined })

  useEffect(() => {
    let cancelled = false

    Promise.all([loadImage(profile.avatar), loadImage(QR_SRC)]).then(([photo, qr]) => {
      if (!cancelled) setFaces({ front: makeFace(photo), back: makeQrFace(qr) })
    })

    return () => { cancelled = true }
  }, [])

  return (
    <div className="relative h-full w-full">
      <Suspense fallback={<CardFallback />}>
        <Lanyard
          frontImage={faces.front}
          backImage={faces.back}
          strapImage={asset('/assets/lanyard/lanyard.png')}
          imageFit="cover"
          cardColor="#141412"
          orientation="portrait"
          finish="glossy"
          cornerRadius={0.28}
          size={0.58}
          anchor="center"
          strapLength={0.62}
          strapColor="#111111"
          strapWidth={0.7}
          metal="graphite"
          gravity={1}
          damping={0.62}
          elasticity={0.55}
          breeze={0.3}
          interactive
          intro
          className="h-full w-full"
        />
      </Suspense>
    </div>
  )
}
