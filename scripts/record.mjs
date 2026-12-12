// Rekam showcase 1080x1920 -> output/showcase.mp4 (30 FPS)
// Persiapan: npm i -D playwright && npx playwright install chromium && sudo apt install ffmpeg
// Jalankan: npm run dev (terminal 1), lalu node scripts/record.mjs (terminal 2)
import { chromium } from 'playwright'
import { execSync } from 'node:child_process'
import fs from 'node:fs'
const URL = process.env.URL || 'http://localhost:5173/?showcase=1'
const DURATION = 60_000
fs.mkdirSync('output', { recursive: true })
const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 1080, height: 1920 }, recordVideo: { dir: 'output', size: { width: 1080, height: 1920 } } })
const page = await ctx.newPage()
await page.goto(URL)
await page.waitForTimeout(DURATION)
await ctx.close(); await browser.close()
const webm = fs.readdirSync('output').find((f) => f.endsWith('.webm'))
execSync(`ffmpeg -y -i output/${webm} -r 30 -c:v libx264 -pix_fmt yuv420p output/showcase.mp4`, { stdio: 'inherit' })
console.log('Selesai: output/showcase.mp4')
