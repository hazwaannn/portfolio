// ===== EDIT DATA PRIBADI DI FILE INI SAJA =====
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
  role: 'Pelajar SMK',
  location: 'Indonesia',
  status: 'Open to magang & kolaborasi',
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
  linktreeBio: '16-year-old creator sharing music, tech insights, and personal moments. Follow my journey on Spotify, TikTok, and Instagram!',
  headline: 'Membangun pengalaman digital dari bangku SMK.',
  intro: 'Saya Hazwan Adji, pelajar SMK yang sedang belajar web development, React, dan Laravel. Saya suka membuat hal sederhana yang bisa dipakai banyak orang.',
  avatar: asset('/profile-hazwan.jpg'), // foto profil lokal di folder public; dipakai Lanyard 3D & Avatar
  formEndpoint: contactEndpoint === 'mailto' ? '' : contactEndpoint, // backend Node/Vercel; kosong = fallback mailto (GitHub Pages)
  quote: 'Belajar hari ini, membangun esok hari.',
  facts: [
    ['Latar belakang', 'Pelajar SMK dengan fokus di pengembangan web dan pemrograman.'],
    ['Minat', 'Web development, antarmuka digital, dan aplikasi mobile.'],
    ['Fokus saat ini', 'Menyelesaikan tugas sekolah, portofolio, dan project kecil.'],
    ['Minat teknis', 'React, Laravel, MySQL, dan Android.'],
  ],
}

// Hobi yang tampil di section About.
export const hobbies = [
  { label: 'Coding', note: 'Setiap hari', icon: Code2 },
  { label: 'Musik', note: 'Sambil ngoding', icon: Music2 },
  { label: 'Main Game', note: 'Waktu luang', icon: Gamepad2 },
  { label: 'Badminton', note: 'Bareng teman', icon: BadmintonIcon },
]

// Ditampilkan sebagai editor `profil.json` di section About.
export const profileJson = {
  status: 'Pelajar',
  lokasi: 'Jakarta',
  fokus: 'Web Dev',
  goal: 'Famous Gamedev',
}

// Isi Linktree @hazwannn, satu per satu, dipakai di section Contact.
export const linktreeLinks = [
  { label: 'Hazwann | SociaBuzz TRIBE', meta: 'Support / Tribe', href: profile.sociabuzz, icon: FaLink },
  { label: 'Hzwnn on Spotify', meta: 'Music', href: profile.spotify, icon: FaSpotify },
  { label: 'TikTok', meta: profile.tiktokHandle, href: profile.tiktok, icon: FaTiktok },
  { label: 'Instagram', meta: profile.instagramHandle, href: profile.instagram, icon: FaInstagram },
  { label: 'Hazwann — Website', meta: 'Portfolio', href: profile.website, icon: FaGlobe },
]

export const navLinks = [
  { id: 'home', label: 'Home', short: 'Home' },
  { id: 'about', label: 'About', short: 'About' },
  { id: 'stack', label: 'Stack', short: 'Stack' },
  { id: 'projects', label: 'Work', short: 'Work' },
  { id: 'certificates', label: 'Certificates', short: 'Certs' },
  { id: 'contact', label: 'Contact', short: 'Contact' },
]

export const stack = [
  { cat: 'Frontend', items: [
    { name: 'HTML5', icon: FaHtml5, desc: 'Struktur dan semantik halaman' },
    { name: 'CSS3', icon: FaCss3Alt, desc: 'Layout, responsif, dan animasi' },
    { name: 'JavaScript', icon: FaJs, desc: 'Logika dan interaksi di browser' },
    { name: 'React', icon: FaReact, desc: 'Antarmuka berbasis komponen' }] },
  { cat: 'Backend', items: [
    { name: 'PHP', icon: FaPhp, desc: 'Bahasa sisi server' },
    { name: 'Laravel', icon: FaLaravel, desc: 'Framework PHP untuk aplikasi web' }] },
  { cat: 'Database', items: [{ name: 'MySQL', icon: SiMysql, desc: 'Menyimpan dan mengelola data' }] },
  { cat: 'Mobile', items: [{ name: 'Java', icon: FaJava, desc: 'Dasar pengembangan Android' }, { name: 'Android Studio', icon: FaAndroid, desc: 'IDE untuk aplikasi Android' }] },
  { cat: 'Tools', items: [
    { name: 'Git', icon: FaGitAlt, desc: 'Version control project' },
    { name: 'GitHub', icon: FaGithub, desc: 'Kolaborasi dan hosting kode' },
    { name: 'VS Code', icon: VscVscode, desc: 'Editor untuk menulis kode' }] },
]

// Project yang ditampilkan di portfolio.
// `sim` menandai project yang punya simulasi interaktif di browser.
// `download` menandai project yang bisa diunduh langsung (mis. APK).
export const projects = [
  { title: 'Hazztify', category: 'Mobile App', year: '2026', variant: 'phone', image: asset('/assets/projects/hazztify.jpg'), desc: 'Aplikasi pemutar musik Android yang dibangun dengan Android Studio dan tampilan glassmorphism yang modern.', stack: ['Android Studio', 'Android SDK', 'XML', 'Material Design'], source: profile.github, download: asset('/downloads/Hazztify.apk'), downloadNote: 'APK Android · 52 MB · unduh langsung' },
  { title: 'Perpustakaan Sekolah', category: 'Web / API', year: '2025', variant: 'terminal', image: asset('/assets/projects/perpustakaan-sekolah.svg'), desc: 'Sistem perpustakaan untuk data buku, anggota, kategori, dan peminjaman, lengkap dengan migration, seeder, dan akun demo.', stack: ['Laravel', 'MySQL', 'Migration', 'Seeder'], source: profile.github, sim: 'perpustakaan' },
  { title: 'Gestural Motion Controller', category: 'Python / Automation', year: '2026', variant: 'terminal', image: asset('/assets/projects/gestural-motion-controller.jpg'), desc: 'Mengubah gerakan tubuh dari webcam menjadi input keyboard dan mouse untuk game Roblox, tanpa injeksi atau memory editing.', stack: ['Python', 'MediaPipe Pose', 'OpenCV', 'PyDirectInput'], source: profile.github, sim: 'motion' },
]

// Belum ada sertifikat resmi. Tambahkan objek { title, issuer, date, verify } di sini setelah didapat.
export const certificates = []

// Ditampilkan di section Certificates sebagai pengganti daftar kosong.
export const certificateGoals = [
  { title: 'Web Development', note: 'HTML, CSS, JavaScript, React' },
  { title: 'Backend Laravel', note: 'PHP, Laravel, MySQL' },
  { title: 'Android Development', note: 'Java, Kotlin, Android Studio' },
]
