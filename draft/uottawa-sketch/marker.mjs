// Generates src/sketchUottawa.ts: the uOttawa portrait in the same loose marker
// style as the Music page drawing (src/sketchStrokes.ts).
//   node draft/uottawa-sketch/marker.mjs
//
// The clean paths below are traced over Assets/Uottawapic.png, in its pixel
// space. Each one is sampled, given a slight hand wobble, broken into pieces
// the way a marker lifts off the page, clipped to the round mount, and written
// back as short Q segments with a time to draw and a start delay.
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const VIEWBOX = [56, 152, 350, 350]
/** Strokes stop at this radius from the box centre (the mount's ring sits at 0.5625). */
const CLIP = 0.5
/** Target length of the whole drawing at speed 1, in seconds (the piano drawing is ~7s). */
const TOTAL = 7

// tone, width, path. Listed in drawing order.
const A = ['ink', 2.3] // outlines
const B = ['ink', 2.0] // features
const C = ['soft', 1.6] // folds and texture
const SRC = [
  // Head and hair
  [A, 'M219,247 Q214,237 214,226 Q212,214 217,204 Q219,197 224,192 Q228,186 235,182 Q241,177 249,175 Q256,172 264,172 Q272,170 280,172 Q290,173 298,178 Q306,182 311,190 Q317,198 318,209 Q320,219 319,230 Q318,240 316,248'],
  [B, 'M228,240 Q229,231 234,225 Q238,221 242,224 Q246,217 252,215 Q257,214 260,217 Q266,211 274,211 Q280,211 283,214 Q290,211 297,214 Q303,217 307,223 Q312,231 314,244'],
  [C, 'M240,190 Q250,182 263,181'],
  [C, 'M272,181 Q286,182 297,191'],
  [C, 'M230,204 Q234,214 234,222'],
  [C, 'M305,203 Q310,212 311,222'],
  // Ears
  [A, 'M230,250 Q224,243 219,246 Q215,251 216,259 Q217,268 222,273 Q227,278 233,274'],
  [A, 'M313,253 Q318,249 320,254 Q321,262 317,268 Q315,271 312,270'],
  [C, 'M224,253 Q220,258 222,265'],
  // Glasses
  [B, 'M230,242 Q230,239 235,239 L273,239 Q278,239 278,244 Q278,252 274,257 Q271,260 263,260 L243,260 Q234,260 231,254 Q230,249 230,242'],
  [B, 'M284,244 Q284,240 289,240 L309,240 Q314,240 314,244 Q314,252 311,257 Q308,261 302,261 L293,261 Q287,261 285,256 Q284,251 284,244'],
  [B, 'M278,245 Q281,242 284,245'],
  [B, 'M230,243 L218,246'],
  // Brows
  [B, 'M241,235 Q250,231 258,231 Q264,231 268,233'],
  [B, 'M287,233 Q296,231 303,232 Q308,233 310,235'],
  // Eyes: the lash line and the pupil
  [B, 'M250,249 Q255,245 261,244.5 Q267,244.5 272,248.5'],
  [B, 'M259.6,248.4 Q261,250.4 262.4,248.4'],
  [B, 'M287.5,249.5 Q292,246 297,245.5 Q302,245.5 306,249'],
  [B, 'M295.6,249.2 Q297,251.2 298.4,249.2'],
  // Nose and mouth
  [B, 'M275.5,257 Q274,265 272.5,268.5 Q271.5,272.5 276,273 L282,272.5'],
  [B, 'M264,284 Q270,286.6 277,286 Q284,286.6 290,283.4'],
  [C, 'M271,291.5 Q277,293.5 283,291.5'],
  // Jaw, neck and collar
  [A, 'M231,257 Q231,276 236,289 Q242,303 252,312 Q261,320 272,321 Q285,320 295,310 Q304,299 308,286 Q312,272 313,258'],
  [A, 'M243,305 Q244,318 241,330'],
  [A, 'M302,300 Q300,314 304,327'],
  [B, 'M236,328 Q268,344 305,327'],
  // Jacket
  [A, 'M236,328 Q226,330 220,338 Q214,348 214,362'],
  [A, 'M305,327 Q316,330 322,340 Q326,350 325,362'],
  [A, 'M236,331 Q205,339 180,353 Q160,365 155,382 Q152,391 158.4,396.7'],
  [A, 'M305,330 Q332,335 352,346 Q370,357 377,378 Q383,400 385,430 L387,470 L388,505'],
  [B, 'M224,345 Q212,385 206,470 L205,505'],
  [B, 'M316,343 Q328,385 334,470 L335,505'],
  [C, 'M214,348 Q197,372 188,400'],
  [C, 'M327,347 Q345,369 352,396'],
  [C, 'M353,404 Q357,430 358,470'],
  [C, 'M216,376 Q210,412 209,460'],
  [C, 'M324,376 Q331,412 331,460'],
  // Presenting arm: cuff, sleeve, then the open hand
  [B, 'M158.4,396.7 Q138.1,397.4 123.1,411'],
  [A, 'M158.4,396.7 Q163.2,403.4 167.9,412.3 Q172.6,421.2 179.1,434.7 Q185.7,448.3 201.6,485 L210,505'],
  [A, 'M123.1,411 Q125,421 127.8,430.6 Q130.7,440.3 135,453.6 Q139.3,467 153.4,504.5'],
  [C, 'M161,404 Q142,406.5 127,418'],
  [C, 'M169,423 Q160.5,437 152,451'],
  [A, 'M143.2,390.9 Q133.7,386 127.8,383.5 Q122,381 117.4,379.9 Q112.8,378.9 107.7,377.7 Q102.6,376.4 97.9,375.6 Q93.2,374.8 90.5,374.7 Q87.8,374.6 86.8,375.3 Q85.8,376 86.3,376.9 Q86.9,377.8 87.8,378.2 Q88.8,378.7 86.2,378.2 Q83.6,377.7 81.7,377.8 Q79.7,377.9 78.8,378.7 Q77.9,379.5 78,380.8 Q78.2,382.1 79.3,382.8 Q80.3,383.5 78.5,383.3 Q76.6,383.2 75.3,384 Q73.9,384.8 74,386.2 Q74,387.7 75.4,388.7 Q76.9,389.7 76.5,390.2 Q76.1,390.7 75.7,391.8 Q75.3,392.9 75.9,394.1 Q76.4,395.3 78.2,396.4 Q80.1,397.5 84.6,399 Q89.1,400.5 93,402 Q97,403.4 98.9,404.4 Q100.8,405.4 98.4,406.1 Q96,406.9 93,407.9 Q89.9,408.9 87.3,409.8 Q84.6,410.6 83.3,411.4 Q82,412.2 82.6,413.6 Q83.2,415 85.3,415.4 Q87.4,415.8 91.7,415.3 Q95.9,414.9 101.5,414.4 Q107.1,414 113.2,413.5 Q119.3,413.1 123.7,413.1 Q128.1,413 133.5,413.2'],
  [B, 'M88.8,378.7 Q98.9,381.7 107.9,384.5'],
  [B, 'M80.3,383.5 Q92.9,387.3 105,390.9'],
  [B, 'M76.9,389.7 Q90,393.7 103.1,397.5'],
  [C, 'M110.6,378.7 Q106.3,388 105.4,393.2 Q104.5,398.4 101.7,404.1'],
  [C, 'M102.6,406.6 Q113.2,404.1 117.6,402.1 Q122,400.1 125.7,394.6'],
]

// ---- helpers -----------------------------------------------------------------
let seed = 11
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const between = (a, b) => a + (b - a) * rand()

/** Points along an M/L/Q path, about every `step` units. */
function sample(d, step = 0.5) {
  const tok = d.match(/[MLQ]|-?\d+(\.\d+)?/g)
  const pts = []
  let i = 0, cx = 0, cy = 0
  const n = () => +tok[i++]
  while (i < tok.length) {
    const c = tok[i++]
    if (c === 'M') { cx = n(); cy = n(); pts.push([cx, cy]) }
    else if (c === 'L') {
      const x = n(), y = n(), k = Math.max(1, Math.ceil(Math.hypot(x - cx, y - cy) / step))
      for (let j = 1; j <= k; j++) pts.push([cx + ((x - cx) * j) / k, cy + ((y - cy) * j) / k])
      cx = x; cy = y
    } else if (c === 'Q') {
      const qx = n(), qy = n(), x = n(), y = n()
      const k = Math.max(1, Math.ceil((Math.hypot(qx - cx, qy - cy) + Math.hypot(x - qx, y - qy)) / step))
      for (let j = 1; j <= k; j++) {
        const t = j / k, u = 1 - t
        pts.push([u * u * cx + 2 * u * t * qx + t * t * x, u * u * cy + 2 * u * t * qy + t * t * y])
      }
      cx = x; cy = y
    }
  }
  return pts
}

const lengthOf = (pts) => pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0)

/** Offsets each point along the line's normal by a slow, smooth wobble. */
function wobble(pts, amp) {
  const f1 = between(0.04, 0.08), f2 = between(0.11, 0.2), p1 = between(0, 6.3), p2 = between(0, 6.3)
  let s = 0
  return pts.map((p, i) => {
    if (i) s += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1])
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1
    const off = amp * (0.7 * Math.sin(s * f1 + p1) + 0.3 * Math.sin(s * f2 + p2))
    return [p[0] - (dy / len) * off, p[1] + (dx / len) * off]
  })
}

/** Breaks a long line where the pen would lift: small gaps, now and then a little overlap. */
function lift(pts) {
  const total = lengthOf(pts)
  if (total < 60) return [pts]
  const pieces = []
  let start = 0, s = 0, next = between(45, 120)
  for (let i = 1; i < pts.length; i++) {
    s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
    if (s >= next && total - s > 8) {
      pieces.push(pts.slice(start, i + 1))
      // overlap (back up a little) or gap (skip ahead a little)
      const shift = Math.round(rand() < 0.55 ? -between(1, 3) / 0.5 : between(1.5, 4) / 0.5)
      start = Math.max(start + 2, Math.min(pts.length - 2, i + shift))
      next = s + between(45, 120)
    }
  }
  pieces.push(pts.slice(start))
  return pieces.filter((p) => p.length > 1)
}

/** Splits a line where it leaves the circle the drawing is clipped to. */
function clip(pts) {
  const [bx, by, bw, bh] = VIEWBOX
  const cx = bx + bw / 2, cy = by + bh / 2, r = CLIP * bw
  const out = []
  let cur = []
  for (const p of pts) {
    if (Math.hypot(p[0] - cx, p[1] - cy) <= r) cur.push(p)
    else if (cur.length) { out.push(cur); cur = [] }
  }
  if (cur.length) out.push(cur)
  return out.filter((p) => lengthOf(p) > 2)
}

/** Writes points as the piano drawing does: M, then Q segments through midpoints, then L. */
function toPath(pts) {
  const step = 3
  const keep = [pts[0]]
  let s = 0
  for (let i = 1; i < pts.length; i++) {
    s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
    if (s >= step) { keep.push(pts[i]); s = 0 }
  }
  if (keep[keep.length - 1] !== pts[pts.length - 1]) keep.push(pts[pts.length - 1])
  const f = (p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`
  if (keep.length === 2) return `M${f(keep[0])} L${f(keep[1])}`
  let d = `M${f(keep[0])}`
  for (let i = 1; i < keep.length - 1; i++) {
    const m = [(keep[i][0] + keep[i + 1][0]) / 2, (keep[i][1] + keep[i + 1][1]) / 2]
    d += ` Q${f(keep[i])} ${f(i === keep.length - 2 ? keep[i + 1] : m)}`
  }
  if (keep.length > 2 && d.endsWith(f(keep[keep.length - 1])) === false) d += ` L${f(keep[keep.length - 1])}`
  return d
}

// ---- build -------------------------------------------------------------------
const strokes = []
for (const [[tone, width], d] of SRC) {
  const amp = tone === 'soft' ? 0.7 : 0.85
  for (const piece of lift(wobble(sample(d), amp)))
    for (const part of clip(piece)) strokes.push({ tone, width, pts: part, len: lengthOf(part) })
}

// Time each stroke by its length, and space them so the whole runs about TOTAL seconds.
const MIN = 0.12, GAP = 0.025
const pace = 0.012
let clock = 0.6
for (const s of strokes) {
  s.duration = Math.max(MIN, s.len * pace)
  s.delay = clock
  clock += s.duration * 0.8 + GAP
}

// Scale the timeline so the drawing finishes at TOTAL seconds.
const fit = TOTAL / clock
for (const s of strokes) { s.duration = Math.max(MIN, s.duration * fit); s.delay *= fit }
clock = TOTAL

const groups = new Map()
for (const s of strokes) {
  const key = `${s.tone}-${s.width}`
  if (!groups.has(key)) groups.set(key, { tone: s.tone, width: s.width, strokes: [] })
  groups.get(key).strokes.push(`      ['${toPath(s.pts)}', ${+s.duration.toFixed(2)}, ${+s.delay.toFixed(2)}],`)
}

const body = [...groups.values()]
  .map((g) => `  {\n    tone: '${g.tone}',\n    width: ${g.width},\n    strokes: [\n${g.strokes.join('\n')}\n    ],\n  },`)
  .join('\n')

const ts = `import type { StrokeGroup } from './sketchStrokes'

/**
 * Ramus in the uOttawa jacket, presenting with an open hand, in the same loose
 * marker style as the piano drawing. Generated by draft/uottawa-sketch/marker.mjs
 * from paths traced over Assets/Uottawapic.png, in that photo's 811x960 pixel
 * space; edit the paths there and rerun it rather than editing this file.
 *
 * Each stroke is [path, seconds to draw, seconds before it starts].
 */
export const UOTTAWA_SKETCH: { viewBox: string; groups: readonly StrokeGroup[] } = {
  viewBox: '${VIEWBOX.join(' ')}',
  groups: [
${body.replace(/^/gm, '  ')}
  ],
}
`
const here = dirname(fileURLToPath(import.meta.url))
writeFileSync(join(here, '../../src/sketchUottawa.ts'), ts)
console.log(`${strokes.length} strokes, ${clock.toFixed(2)}s`)
