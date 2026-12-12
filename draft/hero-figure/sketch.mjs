// Writes src/heroFigureArt.ts: the hero figure as separate, hand-placed ink strokes.
//   node draft/hero-figure/sketch.mjs
//
// The contours come from smooth-art.ts (the traced, cleaned-up drawing). Each
// stroke below takes a stretch of one contour, chosen by hand, and redraws it
// the way a pen would: a slight bow off the guide line, a small run past the
// end where it meets another line, and a stretch of extra pressure. Gaps
// between stretches are deliberate: the line lifts where the form turns away
// or catches the light, and the eye closes it.
import { writeFileSync } from 'node:fs'
import { FIGURE as SMOOTH } from './smooth-art.ts'
import { ARM, ELBOW, FACE, HAIR_TEXTURE, LEFT, OCCLUDERS } from './guides.mjs'

// ---- the guide contours, by name ----------------------------------------------
const all = SMOOTH.flatMap((g) => [...g.parts, ...(g.gesture ?? [])].map((p) => p[1]))
const find = (start) => {
  const d = all.find((p) => p.startsWith(start))
  if (!d) throw new Error('no contour starting ' + start)
  return d
}
const shoeOutline = (dx, dy) => shift('M300,888 Q288,898 287,910 Q287,922 304,923 L344,923 Q360,922 360,910 Q359,897 349,888', dx, dy)
const shoeSole = (dx, dy) => shift('M288,914 Q323,920 359,914', dx, dy)
const shoeToe = (dx, dy) => shift('M299,904 Q323,897 348,904', dx, dy)
function shift(d, dx, dy = 0) {
  let i = 0
  return d.replace(/-?\d+(\.\d+)?/g, (n) => String(Math.round((+n + (i++ % 2 ? dy : dx)) * 10) / 10))
}

const G = {
  skull: find('M225.6,102.9'), fringe: find('M233,98'), jaw: find('M235.6,111.3'),
  earL: find('M234.8,105.4'), earLin: find('M229.8,108'), earR: find('M304.4,108'),
  neckL: find('M245.7,151.6'), neckR: find('M295.2,147.4'), pit: find('M262,171'),
  browL: find('M243.2,93.7'), browR: find('M281.8,92'),
  lidL: find('M250.7,104.6'), lowL: find('M253.3,106.3'), irisL: find('M257.3,101.2'),
  lidR: find('M282.2,105'), irisR: find('M287.7,102.1'),
  lensL: find('M234.8,98.7'), lensR: find('M280.1,100.4'), bridge: find('M275.1,101.2'), templeL: find('M234.8,99.6'),
  noseL: find('M270.5,118.9'), noseR: find('M283,118.9'), noseBase: find('M272.1,124.6'),
  mouth: find('M262.5,133.5'), cornerL: find('M261.4,132.4'), lowerLip: find('M268.4,139.6'),
  shoulderL: find('M222,182 Q200'), shoulderR: find('M320,182 Q342'),
  collarL: find('M222,182 Q228'), collarR: find('M320,182 Q313'), frontCollarL: find('M239,160'), frontCollarR: find('M302,158'),
  neckline: find('M245,173'), frontL: find('M252,198'), frontR: find('M290,198'),
  sideL: find('M186,390'), sideR: find('M356,420'), hemL: find('M187,488'), hemR: find('M304,491'), tee: find('M240,492'),
  ribL: find('M187,474'), raglanL: find('M226,184'), raglanR: find('M316,184'), pocketL: find('M202,410'),
  foldL: find('M214,300'), foldR: find('M324,296'),
  armOut: find('M171,226'), armIn: find('M200,268'), armFold: find('M176,298'),
  pocketArmOut: find('M368,226'), pocketArmIn: find('M340,268'), pocket: find('M319,397'), cuffFold: find('M332,396'), elbowR: find('M364,328'),
  foreTop: find('M158,335'), foreBottom: find('M96,360'), cuffBack: find('M97,328'), cuffFront: find('M82,332 Q'), cuffTop: find('M82,332 L'), cuffRib: find('M91,331'),
  elbowCrease: find('M157,338'),
  hand: find('M76.9,353.8'), gapMiddle: find('M9.4,329.8'), gapPinky: find('M16.8,336.5'), palm: find('M34.2,343.3'), thumbBase: find('M45.5,323.6'),
  legLOut: find('M188,492'), legLIn: find('M266,504'), legRIn: find('M276,504'), legROut: find('M350,492'),
  hemLegL: find('M201,886'), hemLegR: find('M298,886'), creaseL: find('M222,520'), creaseR: find('M322,520'),
  kneeL: find('M206,690'), kneeL2: find('M238,712'), kneeR: find('M300,702'), breakL: find('M210,858'), breakR: find('M326,860'),
  crotch: find('M262,512'),
  shoeL: shoeOutline(-97, 3), soleL: shoeSole(-97, 3), toeL: shoeToe(-97, 3),
  shoeR: shoeOutline(0, 0), soleR: shoeSole(0, 0), toeR: shoeToe(0, 0),
  ground: find('M168,929'),
  strandCrown: find('M245,52'), strandLeft: find('M231,66'), strandRight: find('M281,55'), strandBack: find('M301,64'),
  sideburn: 'M224.6,96 Q225.4,100.5 227.6,103.6',
  pupilL: 'M260.2,102.4 Q260.5,104.8 261.5,105.9', pupilR: 'M290.3,103.1 Q290.6,105.4 291.5,106.4',
  nose: 'M274,109 Q272.8,115.6 270.2,121.2 Q269.4,124 272.6,124.7 L276.6,124.1',
  nostrilR: 'M280.8,123.5 Q282.5,124 283.6,122.6',
  mouthL: 'M262.8,133.6 Q268,135.7 273.6,135.4', mouthR: 'M276.2,135.3 Q281.2,135.2 285.4,133',
  tuft1: 'M234,97.5 Q234.8,90.4 238.6,85.6', tuft2: 'M240.2,88.2 Q243.4,82.4 249.2,79.2',
  tuft3: 'M247.6,84 Q251.2,78.6 257.2,76.6', tuft4: 'M259.2,80.2 Q263.4,75.2 270.2,73.6',
  tuft5: 'M268.4,77.2 Q273.4,74.2 279.4,74.6', tuft6: 'M280.4,78.4 Q286.2,74.8 292.4,76.8',
  tuft7: 'M291.4,80.4 Q298.2,81.8 302.2,88.2', tuft8: 'M300.8,85.4 Q304.2,92.4 305.1,99.6',
  strand1: 'M251,49 Q248,57 247.6,66', strand2: 'M265,45.6 Q264,54 264.6,62', strand3: 'M280,47.6 Q282.4,55 283.4,63',
  strand4: 'M238,58 Q235.6,65 235.8,73', strand5: 'M294,56 Q297.2,63 297.8,71', strand6: 'M227.4,74 Q226.6,81 227.8,88',
}

// The head (measured on Assets/Face2.png) and the presenting arm come from guides.mjs.
Object.assign(G, FACE, ARM, LEFT)
G.torsoR = 'M361,378 Q358.4,430 350,488'
G.pocketR = 'M338,410 Q331,435 324,458'

// ---- geometry -------------------------------------------------------------------
function sample(d, step = 0.4) {
  const tok = d.match(/[MLQZ]|-?\d+(\.\d+)?/g)
  const pts = []
  let i = 0, cx = 0, cy = 0, sx = 0, sy = 0
  const n = () => +tok[i++]
  const line = (x, y) => {
    const k = Math.max(1, Math.ceil(Math.hypot(x - cx, y - cy) / step))
    for (let j = 1; j <= k; j++) pts.push([cx + ((x - cx) * j) / k, cy + ((y - cy) * j) / k])
    cx = x; cy = y
  }
  while (i < tok.length) {
    const c = tok[i++]
    if (c === 'M') { cx = n(); cy = n(); sx = cx; sy = cy; pts.push([cx, cy]) }
    else if (c === 'L') line(n(), n())
    else if (c === 'Z') line(sx, sy)
    else if (c === 'Q') {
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
const cum = (pts) => pts.reduce((a, p, i) => (a.push(i ? a[i - 1] + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), a), [])

/**
 * One ink stroke over the stretch [from, to] of a guide contour.
 *   bow    how far (units) the stroke swings off the guide at its middle; the sign picks the side
 *   lean   a smaller S-shaped drift, so long lines are not perfectly even
 *   over   how far it runs on past its ends
 */
function stroke(name, from, to, { bow = 0, lean = 0, over = 0 } = {}) {
  const pts = sample(G[name]), c = cum(pts), L = c[c.length - 1]
  const seg = pts.filter((_, i) => c[i] >= from * L - 1e-6 && c[i] <= to * L + 1e-6)
  if (seg.length < 2) throw new Error(`empty stroke on ${name}`)
  const sc = cum(seg), sl = sc[sc.length - 1]
  const out = seg.map((p, i) => {
    const a = seg[Math.max(0, i - 1)], b = seg[Math.min(seg.length - 1, i + 1)]
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1
    const s = sc[i] / sl
    const off = bow * Math.sin(Math.PI * s) + lean * Math.sin(2 * Math.PI * s)
    return [p[0] - (dy / len) * off, p[1] + (dx / len) * off]
  })
  if (over) {
    const ext = (p, q) => { const dx = p[0] - q[0], dy = p[1] - q[1], l = Math.hypot(dx, dy) || 1; return [p[0] + (dx / l) * over, p[1] + (dy / l) * over] }
    out.unshift(ext(out[0], out[Math.min(4, out.length - 1)]))
    out.push(ext(out[out.length - 1], out[Math.max(0, out.length - 5)]))
  }
  return out
}

/** Points to an M/Q path through the midpoints, about every `step` units. */
function toPath(pts, step = 3.2) {
  const keep = [pts[0]]
  let s = 0
  for (let i = 1; i < pts.length - 1; i++) {
    s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
    if (s >= step) { keep.push(pts[i]); s = 0 }
  }
  keep.push(pts[pts.length - 1])
  const f = (p) => `${+p[0].toFixed(1)},${+p[1].toFixed(1)}`
  if (keep.length === 2) return `M${f(keep[0])} L${f(keep[1])}`
  let d = `M${f(keep[0])}`
  for (let i = 1; i < keep.length - 1; i++) {
    const end = i === keep.length - 2 ? keep[i + 1] : [(keep[i][0] + keep[i + 1][0]) / 2, (keep[i][1] + keep[i + 1][1]) / 2]
    d += ` Q${f(keep[i])} ${f(end)}`
  }
  return d
}

// ---- the drawing ------------------------------------------------------------------
// [weight, contour, from, to, options, press]. press = [start, end] of the
// stretch drawn with more pressure, as fractions of the stroke; omit for none.
const S = 'silhouette', C = 'clothing', F = 'features', D = 'detail'

const PLAN = {
  // The face in the Music drawing's language: few, short, decided marks.
  head: [
    [S, 'jaw', 0, 0.34, { bow: -0.4, over: 0.8 }, [0.15, 0.75]],
    [S, 'jaw', 0.42, 0.6, { bow: 0.3 }, [0.3, 0.7]],
    [C, 'jaw', 0.66, 0.95, { bow: 0.4 }, [0.1, 0.5]],
    [S, 'earL', 0.36, 0.92, { bow: -0.4 }, [0.25, 0.7]],
    [F, 'earLin', 0.45, 0.9, { bow: 0.3 }],
    [C, 'earR', 0.4, 0.85, { bow: 0.3 }],
    // The neck stops where the shirt collar's band comes round in front of it
    [S, 'neckL', 0.04, 0.46, { bow: -0.4 }, [0.2, 0.7]],
    [C, 'neckR', 0.12, 0.44, { bow: 0.3 }],
    [D, 'pit', 0.2, 0.75, {}],
    // Brows: short, heavier toward the nose
    [F, 'browL', 0.05, 0.95, { bow: -0.4 }, [0.1, 0.5]],
    [F, 'browR', 0.1, 0.92, { bow: -0.3 }, [0.1, 0.45]],
    // Glasses: a firm top rim, the lower rims only half there
    [S, 'lensL', 0, 0.43, { bow: -0.2, over: 0.6 }, [0.05, 0.5]],
    [D, 'lensL', 0.56, 0.74, { bow: 0.3 }],
    [D, 'lensL', 0.88, 0.99, { bow: 0.2 }],
    [F, 'bridge', 0, 1, {}],
    [F, 'templeL', 0, 1, { over: 0.6 }],
    [S, 'lensR', 0, 0.37, { bow: -0.2, over: 0.5 }, [0.1, 0.6]],
    [D, 'lensR', 0.46, 0.66, { bow: 0.3 }],
    // Eyes: an upper lid and the dark of the eye under it
    [F, 'lidL', 0.1, 0.92, { bow: -0.3 }, [0.3, 0.8]],
    [F, 'pupilL', 0, 1, {}, [0, 1]],
    [D, 'lowL', 0.45, 0.85, {}],
    [F, 'lidR', 0.1, 0.94, { bow: -0.3 }, [0.3, 0.8]],
    [F, 'pupilR', 0, 1, {}, [0, 1]],
    // Nose: the bridge's sides faint; the wings, nostrils and base firm
    [D, 'noseSideL', 0, 1, {}],
    [D, 'noseSideR', 0, 1, {}],
    [F, 'noseWingL', 0, 1, {}, [0.3, 0.8]],
    [F, 'noseWingR', 0, 1, {}, [0.3, 0.8]],
    [F, 'nostrilL', 0, 1, {}, [0, 1]],
    [F, 'nostrilR', 0, 1, {}, [0, 1]],
    [C, 'noseBase', 0, 1, {}],
    // Mouth: the line where the lips meet, the upper lip's edge, the lower lip, the corners
    [F, 'mouth', 0, 1, {}, [0.25, 0.75]],
    [D, 'upperLip', 0, 1, {}],
    [C, 'lowerLip', 0.08, 0.92, {}],
    [F, 'cornerL', 0, 1, {}],
    [F, 'cornerR', 0, 1, {}],
    [D, 'philtrum', 0, 1, {}],
  ],
  hair: [
    // A heavy, lumpy outline and the hair over the ears; the rest of the hair is
    // its texture (HAIR_TEXTURE in guides.mjs), written out as the group's texture
    [S, 'hairOutline', 0, 1, { whole: true }, [0.2, 0.7]],
    [C, 'hairInner', 0, 1, { whole: true }],
  ],
  'upper-body': [
    [S, 'shoulderL', 0, 1, { bow: -0.7, over: 1.4 }, [0.35, 0.9]],
    [S, 'shoulderR', 0.08, 1, { bow: 0.6, over: 1.2 }, [0.3, 0.85]],
    // The jacket's neckline runs behind the shirt collar and stops at its edge
    [C, 'jacketNeckL', 0, 1, { bow: -0.3 }],
    [C, 'jacketNeckR', 0, 1, { bow: 0.3 }],
    // Shirt collar: band behind the neck, two pointed leaves, the placket and a button
    [C, 'collarBandL', 0, 1, {}],
    [C, 'collarBandR', 0, 1, {}],
    [C, 'collarLeafL', 0, 1, { bow: 0.3, over: 0.6 }, [0.2, 0.55]],
    [C, 'collarLeafR', 0, 1, { bow: -0.3, over: 0.6 }, [0.2, 0.55]],
    [D, 'placket', 0.05, 1, { bow: 0.3 }],
    [D, 'button', 0, 1, {}],
    // The jacket fronts start below the collar points, which lie over them
    [C, 'frontL', 0.065, 0.44, { bow: 0.8 }, [0.1, 0.5]],
    [C, 'frontL', 0.52, 1, { bow: -0.6, over: 1 }, [0.45, 0.9]],
    [C, 'frontR', 0.065, 0.36, { bow: -0.7 }, [0.15, 0.6]],
    [C, 'frontR', 0.46, 0.92, { bow: 0.6 }],
    [S, 'sideLUp', 0, 1, { bow: -0.5, over: 1 }, [0.3, 0.8]],
    [S, 'sideL', 0, 1, { bow: 0.8, over: 1.2 }, [0.3, 0.8]],
    [S, 'torsoR', 0, 1, { bow: -0.6, over: 1 }],
    [S, 'hemL', 0, 0.9, { bow: 0.5, over: 1.2 }, [0.15, 0.6]],
    [S, 'hemR', 0.14, 1, { bow: 0.5, over: 1.2 }, [0.4, 0.85]],
    [C, 'tee', 0.12, 0.86, { bow: 0.6 }],
  ],
  arms: [
    // Right arm (viewer's left): the upper arm, angled out from the shoulder
    [S, 'armOut', 0, 1, { bow: -0.8, lean: 0.3, over: 1.2 }, [0.2, 0.65]],
    [C, 'armIn', 0.04, 0.5, { bow: 0.4 }],
    [S, 'armIn', 0.56, 1, { bow: -0.3, over: 0.8 }, [0.3, 0.85]],
    [D, 'armFold', 0, 1, { bow: 0.3 }],
    // Left arm (viewer's right): the upper arm at his side, mostly behind the forearm
    [S, 'luOut', 0, 1, { bow: 0.7, over: 1.2 }, [0.25, 0.7]],
    [C, 'luIn', 0.06, 1, { bow: -0.4 }],
    // The forearm, foreshortened, coming up across the body; the elbow; the cuff
    [S, 'lhForeL', 0, 1, { bow: 0.5, over: 0.8 }, [0.3, 0.8]],
    [S, 'lhForeR', 0, 1, { bow: -0.5, over: 0.8 }, [0.2, 0.7]],
    [S, 'lhElbow', 0, 1, { bow: 0.3 }, [0.3, 0.75]],
    [D, 'lhFold', 0, 1, {}],
    [C, 'lhCuffBack', 0, 1, {}],
    [C, 'lhCuffFront', 0, 1, {}, [0.3, 0.7]],
    [D, 'lhCuffRib', 0.1, 0.9, {}],
    // The hand on the chest, back to the viewer: edges, knuckles, tendons, fingers together, thumb
    [S, 'lhTop', 0, 1, {}, [0.3, 0.8]],
    [S, 'lhBottom', 0, 1, {}, [0.2, 0.7]],
    ...[0, 1, 2, 3].map((i) => [D, `lhKnuckle${i}`, 0, 1, {}]),
    [D, 'lhTendon0', 0.1, 1, {}],
    [D, 'lhTendon1', 0.1, 1, {}],
    ...['lhIndex', 'lhMiddle', 'lhRing', 'lhLittle'].map((n) => [F, n, 0, 1, {}, [0.3, 0.7]]),
    ...[0, 1, 2, 3].map((i) => [D, `lhJoint${i}`, 0, 1, {}]),
    [F, 'lhThumb', 0, 1, {}, [0.25, 0.7]],
    [D, 'lhThumbNail', 0, 1, {}],
  ],
  gesture: [
    // Right forearm in its sleeve, the elbow, the rib cuff
    [S, 'foreTop', 0, 1, { bow: -0.6, over: 1.2 }, [0.3, 0.85]],
    [S, 'foreBottom', 0, 0.6, { bow: 0.5, over: 1 }, [0.15, 0.6]],
    [S, 'foreBottom', 0.66, 1, { bow: -0.4, over: 0.8 }, [0.1, 0.6]],
    [C, 'cuffBack', 0, 1, {}],
    [C, 'cuffFront', 0, 1, {}, [0.3, 0.7]],
    [C, 'cuffTop', 0, 1, {}],
    [D, 'cuffRib', 0.1, 0.9, {}],
    [D, 'elbowCrease', 0, 1, {}],
    [D, 'sleeveFold', 0, 1, {}],
    [D, 'sleeveFold2', 0, 1, {}],
    // The open hand, palm up and tipped toward the viewer: the heel and edges,
    // the thumb held away, each finger on its own, then the creases
    [S, 'palmEdge', 0, 1, { whole: true }, [0.2, 0.7]],
    [C, 'thumbBase', 0, 1, {}],
    [F, 'thumb', 0, 1, {}, [0.2, 0.6]],
    [C, 'web', 0, 1, {}],
    ...['fingerIndex', 'fingerMiddle', 'fingerRing', 'fingerLittle'].map((n) => [F, n, 0, 1, {}, [0.25, 0.65]]),
    ...[0, 1, 2, 3].flatMap((i) => [[D, `crease${i}_0`, 0, 1, {}], [D, `crease${i}_1`, 0, 1, {}]]),
    [D, 'thumbCrease', 0, 1, {}],
    [D, 'heartLine', 0, 1, {}],
    [D, 'lifeLine', 0, 1, {}],
  ],
  'clothing-details': [
    [C, 'raglanL', 0.08, 0.7, { bow: 0.6 }],
    [D, 'raglanR', 0.2, 0.82, { bow: -0.5 }],
    [D, 'ribL', 0.1, 0.55, {}],
    [C, 'pocketL', 0, 0.7, { bow: 0.4, over: 0.8 }],
    [C, 'pocketR', 0, 0.7, { bow: -0.4, over: 0.8 }],
    [D, 'foldL', 0.2, 0.85, { bow: 0.6 }],
    [D, 'foldR', 0.3, 0.92, { bow: -0.5 }],
  ],
}

// ---- write -------------------------------------------------------------------------
/**
 * Breaks a long stroke into a run of shorter marks, the way the Music drawing
 * is built: each mark is 14-30 units, and between marks the pen either lifts
 * (a small gap) or comes back down a touch early (a short overlap, set a
 * fraction off the line, as when a line is restated). The lengths and joins
 * follow a fixed pattern, so the result is the same on every run.
 */
const MARK = [38, 26, 47, 31, 22, 42, 29, 51, 34, 24]
const JOIN = [-2.6, 1.1, -3.2, -1.8, 2.4, -2.2, -3.6]
let markN = 0
function marks(pts, weight) {
  const c = cum(pts), L = c[c.length - 1]
  const scale = weight === 'detail' ? 1.3 : 1
  if (weight === 'features' || L < 44 * scale) return [pts]
  const out = []
  let s = 0
  while (s < L - 4) {
    const len = MARK[markN % MARK.length] * scale
    let e = Math.min(L, s + len)
    if (L - e < 9) e = L // no stub at the end
    const seg = pts.filter((_, i) => c[i] >= s && c[i] <= e)
    const side = [0.55, -0.3, 0.2, -0.6, 0.4][markN % 5]
    out.push(seg.length > 1 ? seg.map((p, i) => {
      const a = seg[Math.max(0, i - 1)], b = seg[Math.min(seg.length - 1, i + 1)]
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1
      return [p[0] - (dy / l) * side, p[1] + (dx / l) * side]
    }) : seg)
    s = e + JOIN[markN % JOIN.length]
    markN++
  }
  return out.filter((p) => p.length > 1)
}

/** Cuts a stroke where something in front of it (an occluder it does not belong to) covers it. */
function within(poly, [x, y]) {
  let c = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c
  }
  return c
}
function occlude(name, pts) {
  const front = OCCLUDERS.filter((o) => !o.owner.test(name))
  if (!front.length) return [pts]
  const out = []
  let cur = []
  for (const p of pts) {
    if (front.some((o) => within(o.poly, p))) { if (cur.length > 2) out.push(cur); cur = [] }
    else cur.push(p)
  }
  if (cur.length > 2) out.push(cur)
  return out.filter((p) => cum(p)[p.length - 1] > 2.5)
}
const PRESS = [[0.15, 0.6], [0.3, 0.8], [0.2, 0.7], [0.1, 0.5], [0.35, 0.85]]
const lines = (list, split = true) =>
  list.flatMap(([w, name, from, to, opts, press]) => {
    const visible = occlude(name, stroke(name, from, to, opts))
    if (!visible.length) return []
    const pieces = visible.flatMap((pts) => (split && !opts.whole ? marks(pts, w) : [pts]))
    if (pieces.length === 1) return [`      ['${w}', '${toPath(pieces[0])}'${press ? `, [${press.join(', ')}]` : ''}],`]
    return pieces.map((p, k) => {
      const pr = w === 'detail' || (k + markN) % 3 === 1 ? null : PRESS[(k + markN) % PRESS.length]
      return `      ['${w}', '${toPath(p)}'${pr ? `, [${pr.join(', ')}]` : ''}],`
    })
  }).join('\n')
const lineCount = (block) => block.split('\n').filter((l) => l.trim().startsWith("['")).length

const groups = ['head', 'hair', 'upper-body', 'arms', 'clothing-details'].map((id) => {
  const gesture = id === 'arms' ? `\n    gesture: [\n${lines(PLAN.gesture)}\n    ],` : ''
  const shade = id === 'hair' ? `\n    shade: '${G.hairShade}',\n    texture: [\n${HAIR_TEXTURE.map(([w, d]) => `      ['${w}', '${d}'],`).join('\n')}\n    ],` : ''
  return `  {\n    id: '${id}',${shade}\n    parts: [\n${lines(PLAN[id])}\n    ],${gesture}\n  },`
})

const count = groups.reduce((n, g) => n + lineCount(g), 0) // includes the texture
const coords = groups.join('').match(/'M[^']+'/g).join(' ').match(/-?\d+(\.\d+)?/g).map(Number)
const xs = coords.filter((_, i) => i % 2 === 0), ys = coords.filter((_, i) => i % 2 === 1)
const M = 8
const box = [Math.floor(Math.min(...xs) - M), Math.floor(Math.min(...ys) - M)]
box.push(Math.ceil(Math.max(...xs) + M) - box[0], Math.ceil(Math.max(...ys) + M) - box[1])
const ts = `/**
 * The line art for <HeroFigure>: Ramus from the head to the jacket hem, in the
 * zip-up fleece from Assets/Uottawapic.png, worn open without its own collar,
 * over a collared shirt (the collar and the full hair from Assets/Face2.png). His left hand rests in the jacket pocket; his right
 * hand is open, palm up, turned toward the page's text as if introducing it.
 * The hair is filled with short black strokes that follow the way it grows,
 * traced from Assets/Face2.png.
 *
 * It is drawn the way the Music page's piano drawing is: many short ink marks
 * rather than closed outlines. Long contours are laid down as runs of strokes
 * that lift or overlap where they meet; they break where the form turns away,
 * and areas such as the chin and the far lens are left for the eye.
 *
 * Every part is [weight, path, press?]:
 *   weight  picks the base width and opacity from FIGURE_STYLE in HeroFigure.tsx
 *           (silhouette, clothing, features, detail)
 *   press   [start, end], as fractions of the stroke: the stretch drawn with more
 *           pressure, so the line swells there and thins toward its ends
 *
 * Generated by draft/hero-figure/sketch.mjs, which says where each stroke
 * starts, stops and bends. Small edits can be made here directly; for larger
 * ones, change the plan there and rerun it.
 * Coordinates are in the same space as before the legs were cut; FIGURE_VIEWBOX
 * crops to the drawing. ${count} strokes.
 */
export type Weight = 'silhouette' | 'clothing' | 'features' | 'detail'
export type Part = readonly [Weight, string, (readonly [number, number])?]
export type FigureGroup = {
  id: 'head' | 'hair' | 'upper-body' | 'arms' | 'clothing-details'
  /** A grey fill behind the lines (the hair), as a closed path; off unless FIGURE_STYLE.hairShade is set. */
  shade?: string
  /** Many short strokes that fill an area (the hair); they draw in together, top to bottom. */
  texture?: readonly Part[]
  parts: readonly Part[]
  /** The presenting forearm and hand: drawn with the arms, and the only part that moves when idle. */
  gesture?: readonly Part[]
}

export const FIGURE_VIEWBOX = '${box.join(' ')}'
/** The elbow the presenting forearm turns about when idle, in viewBox units. */
export const GESTURE_PIVOT = [${ELBOW[0]}, ${ELBOW[1]}] as const

export const FIGURE: readonly FigureGroup[] = [
${groups.join('\n')}
]
`
writeFileSync(new URL('../../src/heroFigureArt.ts', import.meta.url), ts)
console.log(`${count} strokes`)
