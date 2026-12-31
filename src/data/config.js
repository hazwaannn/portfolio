// ===== DATA PRIBADI & STRUKTUR =====
// Teks yang tampil (label, deskripsi, terjemahan) ada di src/i18n/translations.js.
// Di file ini cukup atur data, tautan, ikon, dan aset.
import { FaHtml5, FaCss3Alt, FaJs, FaReact, FaJava, FaPhp, FaLaravel, FaGitAlt, FaGithub, FaAndroid, FaInstagram, FaTiktok, FaSpotify, FaGlobe, FaLink } from 'react-icons/fa'
import { SiMysql } from 'react-icons/si'
import { VscVscode } from 'react-icons/vsc'
import { Code2, Gamepad2, Music2 } from 'lucide-react'
import { asset } from '../lib/asset'
import BadmintonIcon from '../components/icons/BadmintonIcon'

// Kosong/mailto = pakai fallback mailto (hosting statis seperti GitHub Pages).
const contactEndpoint = import.meta.env.VITE_CONTACT_ENDPOINT ?? '/api/contact'

export const profile = {
  name: 'Hazwan Adji',
  initials: 'HA',
  email: 'hazwanadji44@gmail.com',
  github: 'https://github.com/hazwaannn',
  linkedin: 'https://linkedin.com/in/hazwan-adji',
  // Data sosial di bawah diambil dari profil Linktree @hazwannn.
  instagram: 'https://instagram.com/_hhzwn',
  instagramHandle: '@_hhzwn',
  tiktok: 'https://www.tiktok.com/@hazwannnnz?is_from_webapp=1&sender_device=pc',
  tiktokHandle: '@hazwannnnz',
  spotify: 'https://open.spotify.com/user/31jdknqtlm6mr4jypiyt5tqnyzs4?si=6c8de9707e8945ac',
  sociabuzz: 'https://sociabuzz.com/hzwnndj/tribe',
  website: 'https://hazwanporto.vercel.app',
  linktree: 'https://linktr.ee/hazwannn?utm_source=linktree_profile_share&ltsid=572c58d3-fd05-4b5d-a6bc-530f87a963ec',
  avatar: asset('/profile-hazwan.jpg'), // foto profil lokal di folder public; dipakai Lanyard 3D & Avatar
  formEndpoint: contactEndpoint === 'mailto' ? '' : contactEndpoint, // backend Node/Vercel; kosong = fallback mailto (GitHub Pages)
}

// Foto editorial section About: versi terang & gelap mengikuti tema.
export const aboutPortrait = {
  light: asset('/images/IMG_6610.webp'),
  dark: asset('/images/IMG_6609.webp'),
}

// Hobi yang tampil di section About. Label diterjemahkan lewat `hobbies.items`.
export const hobbies = [
  { id: 'coding', icon: Code2 },
  { id: 'music', icon: Music2 },
  { id: 'gaming', icon: Gamepad2 },
  { id: 'badminton', icon: BadmintonIcon },
]

// Isi Linktree @hazwannn, satu per satu, dipakai di section Contact.
export const linktreeLinks = [
  { label: 'Hazwann | SociaBuzz TRIBE', metaKey: 'support', href: profile.sociabuzz, icon: FaLink },
  { label: 'Hzwnn on Spotify', metaKey: 'music', href: profile.spotify, icon: FaSpotify },
  { label: 'TikTok', meta: profile.tiktokHandle, href: profile.tiktok, icon: FaTiktok },
  { label: 'Instagram', meta: profile.instagramHandle, href: profile.instagram, icon: FaInstagram },
  { label: 'Hazwann — Website', metaKey: 'portfolio', href: profile.website, icon: FaGlobe },
]

// Urutan section di navbar. Label diterjemahkan lewat `nav` dan `navShort`.
export const navLinks = [
  { id: 'home' },
  { id: 'about' },
  { id: 'stack' },
  { id: 'projects' },
  { id: 'certificates' },
  { id: 'contact' },
]

export const stack = [
  { cat: 'Frontend', items: [
    { name: 'HTML5', icon: FaHtml5 },
    { name: 'CSS3', icon: FaCss3Alt },
    { name: 'JavaScript', icon: FaJs },
    { name: 'React', icon: FaReact }] },
  { cat: 'Backend', items: [
    { name: 'PHP', icon: FaPhp },
    { name: 'Laravel', icon: FaLaravel }] },
  { cat: 'Database', items: [{ name: 'MySQL', icon: SiMysql }] },
  { cat: 'Mobile', items: [{ name: 'Java', icon: FaJava }, { name: 'Android Studio', icon: FaAndroid }] },
  { cat: 'Tools', items: [
    { name: 'Git', icon: FaGitAlt },
    { name: 'GitHub', icon: FaGithub },
    { name: 'VS Code', icon: VscVscode }] },
]

// Project yang ditampilkan di portfolio. `id` dipakai untuk mengambil terjemahan.
// `sim` menandai project yang punya simulasi interaktif; bila ada `simUrl`, tombol simulasi membuka URL itu.
// `download` menandai project yang bisa diunduh langsung (mis. APK).
export const projects = [
  { id: 'hazztify', title: 'Hazztify', category: 'Mobile App', year: '2026', variant: 'phone', image: asset('/assets/projects/hazztify.jpg'), stack: ['Android Studio', 'Android SDK', 'XML', 'Material Design'], source: profile.github, download: asset('/downloads/Hazztify.apk') },
  { id: 'perpustakaan', title: 'Perpustakaan Sekolah', category: 'Web / API', year: '2025', variant: 'terminal', image: asset('/assets/projects/perpustakaan-showcase-16x9-v2.png'), stack: ['Laravel', 'MySQL', 'Migration', 'Seeder'], source: 'https://github.com/hazwaannn/perpustakaan-sekolah-hazwan', sim: 'perpustakaan', simUrl: 'https://perpus-tamansiswa2.infinityfree.me/' },
  { id: 'motion', title: 'Gestural Motion Controller', category: 'Python / Automation', year: '2026', variant: 'terminal', image: asset('/assets/projects/gestural-motion-controller.jpg'), stack: ['Python', 'MediaPipe Pose', 'OpenCV', 'PyDirectInput'], source: profile.github, sim: 'motion' },
]

// Belum ada sertifikat resmi. Tambahkan objek { title, issuer, date, verify } di sini setelah didapat.
export const certificates = []
