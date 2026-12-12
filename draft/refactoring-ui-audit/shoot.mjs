// Full-page screenshots of every page at real device widths, via the
// DevTools protocol (so 375 px is a true 375 px viewport, unlike
// --window-size, which headless Edge clamps to about 500 px).
//
//   node draft/refactoring-ui-audit/shoot.mjs --base http://localhost:5190 --label before
//   node draft/refactoring-ui-audit/shoot.mjs --base http://localhost:5190 --label after --widths 1280,375
//
// Writes <label>_<yyyy-MM-dd_HHmm>/<page>-<width>.png next to this script.
// Reduced motion is on, so scroll reveals are already in place.
import { spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`)
  return i > 0 ? process.argv[i + 1] : fallback
}

const BASE = arg('base', 'http://localhost:5190').replace(/\/$/, '')
const LABEL = arg('label', 'shot')
const WIDTHS = arg('widths', '1280,375').split(',').map(Number)
const BROWSER = arg(
  'browser',
  'C:\\Program Files (x86)\\Microsoft\\EdgeCore\\158.0.4370.61\\msedge.exe',
)
const PAGES = [
  ['intro', '/'],
  ['music', '/music'],
  ['stem', '/stem'],
  ['achievements', '/achievements'],
  ['404', '/does-not-exist'],
]

const pad = (n) => String(n).padStart(2, '0')
const now = new Date()
const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}`
const outDir = join(here, `${LABEL}_${stamp}`)
mkdirSync(outDir, { recursive: true })

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// --- Launch the browser and find its DevTools port -------------------------
const profile = mkdtempSync(join(tmpdir(), 'shoot-'))
const browser = spawn(
  BROWSER,
  [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    '--remote-debugging-port=0',
    `--user-data-dir=${profile}`,
    'about:blank',
  ],
  { stdio: 'ignore' },
)

const portFile = join(profile, 'DevToolsActivePort')
for (let i = 0; i < 100 && !existsSync(portFile); i++) await sleep(100)
const [port, wsPath] = readFileSync(portFile, 'utf8').trim().split('\n')

// --- A minimal CDP client ---------------------------------------------------
const ws = new WebSocket(`ws://127.0.0.1:${port}${wsPath}`)
await new Promise((resolve, reject) => {
  ws.onopen = resolve
  ws.onerror = reject
})

let nextId = 1
const pending = new Map()
const waiters = []
ws.onmessage = ({ data }) => {
  const msg = JSON.parse(data)
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id)
    pending.delete(msg.id)
    if (msg.error) reject(new Error(msg.error.message))
    else resolve(msg.result)
  } else if (msg.method) {
    for (const w of [...waiters]) {
      if (w.method === msg.method && w.sessionId === msg.sessionId) {
        waiters.splice(waiters.indexOf(w), 1)
        w.resolve(msg.params)
      }
    }
  }
}

function send(method, params = {}, sessionId) {
  const id = nextId++
  ws.send(JSON.stringify({ id, method, params, sessionId }))
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }))
}

function once(method, sessionId, timeout = 30000) {
  return Promise.race([
    new Promise((resolve) => waiters.push({ method, sessionId, resolve })),
    sleep(timeout).then(() => null),
  ])
}

async function evaluate(sessionId, expression) {
  const { result } = await send(
    'Runtime.evaluate',
    { expression, awaitPromise: true, returnByValue: true },
    sessionId,
  )
  return result.value
}

// --- Shoot ------------------------------------------------------------------
const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true })
await send('Page.enable', {}, sessionId)
await send('Runtime.enable', {}, sessionId)
await send(
  'Emulation.setEmulatedMedia',
  { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] },
  sessionId,
)

const setViewport = (width, height) =>
  send(
    'Emulation.setDeviceMetricsOverride',
    { width, height, deviceScaleFactor: 1, mobile: width < 768 },
    sessionId,
  )

for (const [name, path] of PAGES) {
  for (const width of WIDTHS) {
    await setViewport(width, 900)
    const loaded = once('Page.loadEventFired', sessionId)
    await send('Page.navigate', { url: BASE + path }, sessionId)
    await loaded
    await evaluate(sessionId, 'document.fonts.ready.then(() => true)')
    await sleep(400)

    // Make the viewport as tall as the page, so lazy images load and the
    // capture is the whole page. Measure twice: images can change the height.
    let height = 0
    for (let pass = 0; pass < 3; pass++) {
      const h = await evaluate(sessionId, 'Math.ceil(document.documentElement.scrollHeight)')
      if (h === height) break
      height = Math.min(h, 16000)
      await setViewport(width, height)
      // Loaded is not enough: with decoding="async" an image can be complete
      // but not yet decoded when the capture fires, and then it paints blank.
      await evaluate(
        sessionId,
        `Promise.race([
          Promise.all([...document.images].map((i) =>
            (i.complete ? Promise.resolve() :
              new Promise((r) => { i.addEventListener('load', r); i.addEventListener('error', r) }))
            .then(() => i.decode().catch(() => {})))),
          new Promise((r) => setTimeout(r, 15000)),
        ]).then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))))`,
      )
      await sleep(500)
    }

    const { data } = await send('Page.captureScreenshot', { format: 'png' }, sessionId)
    const file = join(outDir, `${name}-${width}.png`)
    writeFileSync(file, Buffer.from(data, 'base64'))
    console.log(`${name}-${width}.png`.padEnd(24), `${width}x${height}`)
  }
}

ws.close()
browser.kill()
await sleep(500)
rmSync(profile, { recursive: true, force: true })
console.log(`Saved to ${outDir}`)
