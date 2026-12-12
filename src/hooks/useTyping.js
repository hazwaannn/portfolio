import { useEffect, useState } from 'react'

// Typing yang benar-benar berhenti saat component unmount / kata berganti.
// Timer lama dibersihkan, jadi tidak ada tulisan yang ketik ulang dua kali.
export default function useTyping(words, speed = 72, pause = 1500) {
  const [text, setText] = useState('')
  const [index, setIndex] = useState(0)
  const [deleting, setDeleting] = useState(false)

  // Daftar kata berganti saat bahasa diganti: mulai mengetik dari awal agar
  // tidak ada sisa huruf dari kata bahasa sebelumnya.
  useEffect(() => {
    setText('')
    setIndex(0)
    setDeleting(false)
  }, [words])

  useEffect(() => {
    const word = words[index % words.length] || ''
    let timer
    let hold

    if (!deleting) {
      if (text.length < word.length) {
        timer = setTimeout(() => setText(word.slice(0, text.length + 1)), speed)
      } else {
        hold = setTimeout(() => setDeleting(true), pause)
      }
    } else if (text.length > 0) {
      timer = setTimeout(() => setText(word.slice(0, text.length - 1)), Math.max(28, speed * 0.55))
    } else {
      setDeleting(false)
      setIndex((v) => (v + 1) % words.length)
    }

    return () => { clearTimeout(timer); clearTimeout(hold) }
  }, [text, deleting, index, words, speed, pause])

  return text
}
