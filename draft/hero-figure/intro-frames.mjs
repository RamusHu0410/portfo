// Renders stills of the dot intro (same maths as INTRO in HeroFigure.tsx) to
// draft/hero-figure/intro-<t>.json, for intro-frames.ps1 to draw.
//   node draft/hero-figure/intro-frames.mjs
import { writeFileSync } from 'node:fs'
import { FIGURE, FIGURE_VIEWBOX } from '../../src/heroFigureArt.ts'

const count = 1400, travel = 1.7, sweepS = 0.9, hold = 0.5
function sample(d, step) {
  const tok = d.match(/[MLQ]|-?\d+(\.\d+)?/g) ?? []
  const pts = []
  let i = 0, cx = 0, cy = 0
  const n = () => Number(tok[i++])
  while (i < tok.length) {
    const c = tok[i++]
    if (c === 'M') { cx = n(); cy = n(); pts.push([cx, cy]) }
    else if (c === 'L' || c === 'Q') {
      const [qx, qy] = c === 'Q' ? [n(), n()] : [0, 0]
      const x = n(), y = n(), k = Math.max(1, Math.round(Math.hypot(x - cx, y - cy) / step))
      for (let j = 1; j <= k; j++) {
        const t = j / k, u = 1 - t
        pts.push(c === 'Q' ? [u * u * cx + 2 * u * t * qx + t * t * x, u * u * cy + 2 * u * t * qy + t * t * y] : [cx + (x - cx) * t, cy + (y - cy) * t])
      }
      cx = x; cy = y
    }
  }
  return pts
}
let s = 20260410
const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
const [x0, y0, w, h] = FIGURE_VIEWBOX.split(' ').map(Number)
const all = FIGURE.flatMap((g) => [...(g.texture ?? []), ...g.parts, ...(g.gesture ?? [])])
const fine = all.map((p) => sample(p[1], 2))
const total = fine.reduce((a, p) => a + p.length * 2, 0)
const step = Math.max(4, total / count)
const dots = [], lines = []
all.forEach((part, k) => {
  const pts = fine[k], right = Math.max(...pts.map((p) => p[0]))
  const start = hold + ((x0 + w - right) / w) * sweepS
  lines.push({ d: part[1], at: start + travel * 0.7 })
  const every = Math.max(1, Math.round(step / 2))
  for (let j = 0; j < pts.length; j += every) {
    const [x, y] = pts[j]
    const d = start + rand() * 0.25
    dots.push({ x, y, sx: x0 + rand() * w, sy: y0 + rand() * h, d, f: d + travel * 0.85 })
  }
})
// The CSS easing cubic-bezier(0.55, 0.05, 0.25, 1), approximated by sampling.
function ease(p) {
  const bez = (t, a, b) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t ** 2 * b + t ** 3
  let lo = 0, hi = 1
  for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (bez(m, 0.55, 0.25) < p) lo = m; else hi = m }
  return bez(lo, 0.05, 1)
}
for (const t of [0.3, 1.4, 2.1, 3.3]) {
  const frame = { viewBox: FIGURE_VIEWBOX, dots: [], lines: [] }
  for (const d of dots) {
    const p = Math.min(1, Math.max(0, (t - d.d) / travel))
    const op = Math.min(1, t / 0.35) * (t > d.f ? Math.max(0, 1 - (t - d.f) / 0.4) : 1)
    if (op <= 0) continue
    const e = ease(p)
    frame.dots.push([d.sx + (d.x - d.sx) * e, d.sy + (d.y - d.sy) * e, op])
  }
  for (const l of lines) { const op = Math.min(1, Math.max(0, (t - l.at) / 0.5)); if (op > 0) frame.lines.push([l.d, op]) }
  writeFileSync(new URL(`./intro-${t}.json`, import.meta.url), JSON.stringify(frame))
}
console.log(`${dots.length} dots, step ${step.toFixed(1)}, total ${(sweepS + 0.25 + travel + 0.5).toFixed(2)}s`)
