// Semua aset di folder public harus lewat helper ini supaya tetap benar
// saat website di-host di subfolder (mis. GitHub Pages /portfolio/).
const base = import.meta.env.BASE_URL || '/'

export const asset = (path = '') => `${base}${String(path).replace(/^\/+/, '')}`
