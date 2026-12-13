const c = (v) => `rgb(var(--${v}) / <alpha-value>)`
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: { bg: c('bg'), panel: c('panel'), card: c('card'), fg: c('fg'), muted: c('muted'), line: c('line'), violet: c('violet'), blue: c('blue'), cyan: c('cyan') },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'], display: ['"Space Grotesk"', 'Inter', 'sans-serif'], serif: ['"Playfair Display"', 'Georgia', 'serif'], mono: ['"JetBrains Mono"', 'Consolas', 'monospace'] },
      keyframes: {
        float: { '0%,100%': { transform: 'translate3d(0,0,0)' }, '50%': { transform: 'translate3d(0,-12px,0)' } },
        sway: { '0%,100%': { transform: 'translate3d(0,0,0) rotate(-7deg)' }, '50%': { transform: 'translate3d(9px,-18px,0) rotate(7deg)' } },
        drift: { '0%,100%': { transform: 'translate3d(0,0,0) scale(1)' }, '33%': { transform: 'translate3d(16px,-24px,0) scale(1.06)' }, '66%': { transform: 'translate3d(-12px,-8px,0) scale(0.96)' } },
        orbit: { '0%,100%': { transform: 'translate3d(0,0,0)' }, '50%': { transform: 'translate3d(-24px,18px,0)' } },
        blink: { '50%': { opacity: 0 } },
        particle: {
          '0%,100%': { transform: 'translate3d(0,0,0)', opacity: '0.35' },
          '50%': { transform: 'translate3d(8px,-16px,0)', opacity: '0.9' },
        },
      },
      animation: {
        float: 'float 7s ease-in-out infinite',
        sway: 'sway 9s ease-in-out infinite',
        drift: 'drift 11s ease-in-out infinite',
        orbit: 'orbit 14s ease-in-out infinite',
        blink: 'blink 1s step-end infinite',
        particle: 'particle 15s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
