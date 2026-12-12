# Developer Portfolio + Showcase (React · Vite · Tailwind · Framer Motion)

## Instalasi & menjalankan
```bash
npm install
npm run dev        # http://localhost:5173        -> website portfolio
                   # http://localhost:5173/?showcase=1 -> tampilan showcase 9:16 (editor + desktop + HP)
npm run build      # hasil di folder dist/
```

## Mengganti data pribadi
Edit **satu file**: `src/data/config.js` (nama, email, GitHub, Instagram, about, skills, projects, certificates).
Foto profil: taruh gambar di `public/` lalu isi `avatar: '/foto.jpg'`.

## Struktur
`src/sections` (Hero, About, Skills, Projects, Certificates, Contact) · `src/components` · `src/data` · `src/animations` · `src/hooks` · `src/showcase` (editor + frame desktop + frame HP)

## Membuat video showcase (1080x1920, 30 FPS, ±60 dtk)
Mode `?showcase=1` memutar alur otomatis: Home → About → Skills → Projects → Certificates → Contact → Home. Desktop & HP memuat website yang sama dan scroll sinkron.
```bash
npm i -D playwright && npx playwright install chromium   # perlu ffmpeg terpasang
npm run dev                                              # terminal 1
node scripts/record.mjs                                  # terminal 2 -> output/showcase.mp4
```
Alternatif: buka `/?showcase=1` di browser lalu rekam dengan OBS (canvas 1080x1920).

## Contact + backend Gmail
Form kontak POST ke `/api/contact`. Backend memakai Nodemailer + SMTP Gmail dan mengirim pesan ke `hazwanadji44@gmail.com`.

```bash
copy .env.example .env   # lalu isi GMAIL_APP_PASSWORD
npm run dev              # http://localhost:5173 -> API ikut aktif via plugin Vite
npm run build
npm start                # opsional: serve dist + API di http://localhost:3001
```

`GMAIL_APP_PASSWORD` harus **App Password** (16 karakter), bukan password akun Gmail. Buat di Google Account → Security → 2-Step Verification → App passwords. Jangan simpan password asli di `src/`.

Untuk Vercel, deploy seperti biasa lalu tambahkan `GMAIL_USER` dan `GMAIL_APP_PASSWORD` di Project Settings → Environment Variables. File `api/contact.js` otomatis jadi serverless function `/api/contact`.

Semua tautan dari Linktree @hazwannn (SociaBuzz, Spotify, TikTok, Instagram, Website) tampil satu per satu di section Contact lewat `src/data/config.js` → `linktreeLinks`.

## Deploy ke GitHub Pages (otomatis)

Website di-host di **https://hazwaannn.github.io/portfolio/** dan ter-update otomatis setiap kali ada push ke branch `main`.

- Workflow: `.github/workflows/deploy.yml` (build Vite → upload artifact → deploy Pages).
- Base path produksi diatur lewat `VITE_BASE=/portfolio/`; lokal tetap `./` sehingga `npm run dev` tidak berubah.
- Form kontak memakai fallback **mailto** di GitHub Pages karena hosting statis tidak bisa menjalankan `/api/contact`. Di lokal/Vercel backend Gmail tetap dipakai.
- Semua aset `public/` diambil lewat `src/lib/asset.js` supaya benar saat di-host di subfolder.

Cara update fitur:

```bash
# edit file di src/...
git add .
git commit -m "feat: ..."
git push
```

Tidak perlu build manual — GitHub Actions yang build dan deploy. Progresnya bisa dilihat di tab **Actions** repo.

### Setup awal (sudah dilakukan)

1. Buat repo `hazwaannn/portfolio` (public).
2. Settings → Pages → Build and deployment → Source: **GitHub Actions**.
3. Push ke `main` → workflow berjalan → website live.

Catatan: file `public/downloads/Hazztify.apk` berukuran ±52 MB, masih di bawah batas 100 MB GitHub, tapi membuat clone repo cukup berat.

## Catatan
- Dual theme premium (dark charcoal + purple/cyan, light slate + purple/blue) di kanan navbar. Tersimpan di localStorage dan mendeteksi preferensi sistem saat kunjungan pertama; inline script di `index.html` mencegah flash theme saat load. Warna terpusat di `src/styles/index.css` lewat CSS variables.
- Tambah project: tambahkan objek baru di `projects` (variant: browser | phone | terminal | split).
- Ganti gambar: taruh file di `public/` lalu isi `avatar` di config.

## Enhancement layer (motion)
Semua tambahan ada di `src/enhance/` (Marquee, Divider, DecorLayer, CustomCursor, Loader, CursorFollow). Hapus pemakaiannya di `src/Portfolio.jsx` untuk menonaktifkan. Efek teks: `Split` punya prop `variant="blur"` dan `by="char"`. Semua efek menghormati `prefers-reduced-motion`.
