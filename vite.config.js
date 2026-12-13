import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { contactApiPlugin } from './server/vitePlugin.js'

export default defineConfig({
  // Base relatif: satu build jalan di subfolder GitHub Pages (/portfolio/)
  // maupun di akar domain sendiri (hazwanadji.my.id). Bisa dioverride
  // lewat VITE_BASE bila perlu.
  base: process.env.VITE_BASE || './',
  plugins: [react(), contactApiPlugin()], // /api/contact aktif di dev & preview
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three'
          if (id.includes('node_modules/gsap')) return 'gsap'
          if (id.includes('node_modules/framer-motion') || id.includes('node_modules/motion-dom') || id.includes('node_modules/motion-utils')) return 'motion'
          if (id.includes('node_modules/react-icons') || id.includes('node_modules/lucide-react')) return 'icons'
          if (id.includes('node_modules/react')) return 'react'
        },
      },
    },
  },
})
