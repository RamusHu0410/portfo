// The arms and hands for the hero figure, used by sketch.mjs through guides.mjs.
//
// Right arm (viewer's left): presenting. The upper arm comes down from the
// shoulder, close to his side; the elbow bends; the forearm runs outward and
// toward the viewer (so it reads short), 8 degrees below level, keeping the hand
// near the body. The wrist lifts the hand
// 16 degrees: palm up and tipped toward the viewer, so its inner surface shows
// but not square on. The thumb is on the far (upper) edge, held away from the
// palm. The four fingers lie side by side, touching, and each bends up at its
// joints, so together they make a soft upward arc. Finger lengths are about 8-10% over average
// proportions (the middle finger a little longer than the palm): a pianist's
// hand, not a caricature.
//
// Left arm (viewer's right): reserved. The upper arm hangs by his side; the
// forearm comes forward and up across the body; the back of the hand rests on
// the upper chest, fingers together and gently curled toward it, thumb along
// the top. The palm is hidden.

const pt = (p) => `${+p[0].toFixed(1)},${+p[1].toFixed(1)}`
/** A smooth path through absolute points (each inner point a control, passing the midpoints). */
function through(q) {
  let d = `M${pt(q[0])}`
  if (q.length === 2) return `${d} L${pt(q[1])}`
  for (let i = 1; i < q.length - 1; i++) {
    const end = i === q.length - 2 ? q[i + 1] : [(q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2]
    d += ` Q${pt(q[i])} ${pt(end)}`
  }
  return d
}
const rad = (d) => (d * Math.PI) / 180
const add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k]
/** A unit vector pointing to the viewer's left, `deg` degrees above level. */
const leftward = (deg) => [-Math.cos(rad(deg)), -Math.sin(rad(deg))]

/** A hand frame: u from the wrist toward the fingers, v across it (positive = the upper edge on screen). */
function frame(wrist, deg) {
  const U = leftward(deg)
  const N = [-U[1], U[0]] // U turned a quarter, pointing up the screen
  const P = ([u, v]) => [wrist[0] + u * U[0] + v * N[0], wrist[1] + u * U[1] + v * N[1]]
  return { P, path: (pts) => through(pts.map(P)) }
}

/**
 * One finger, in a hand frame: a U-shaped outline (out along one side, round
 * the tip, back along the other) and creases at its two joints.
 *   base   the knuckle, in the frame        deg   its direction off the hand's axis
 *   curl   how much each joint turns it      lens  its three phalanges
 *   w      its width at the base
 *   from   how far out each side starts ([upper, lower]), where it parts from its neighbour
 */
function finger(F, base, deg, curl, lens, w, from = [5, 5]) {
  const c = [], a = [], wid = []
  const total = lens.reduce((x, y) => x + y, 0)
  let p = base, ang = rad(deg), s = 0
  lens.forEach((len, j) => {
    for (let k = 0; k < len; k++) {
      c.push(p); a.push(ang); wid.push(w * (1 - 0.16 * (s / total)))
      p = [p[0] + Math.cos(ang), p[1] + Math.sin(ang)]
      s++
    }
    if (j < 2) ang += rad(curl)
  })
  c.push(p); a.push(ang); wid.push(w * 0.84)
  const normal = (k) => [-Math.sin(a[k]), Math.cos(a[k])]
  const side = (k, sign) => add(c[k], normal(k), (sign * wid[k]) / 2)
  const end = c.length - 1, r = wid[end] / 2
  const upper = [], lower = []
  for (let k = Math.round(from[0]); k < end; k += 3) upper.push(side(k, 1))
  for (let k = Math.round(from[1]); k < end; k += 3) lower.push(side(k, -1))
  const tip = [0.2, 0.4, 0.6, 0.8].map((f) => {
    const t = a[end] + Math.PI / 2 - f * Math.PI
    return [c[end][0] + Math.cos(t) * r * 1.08, c[end][1] + Math.sin(t) * r]
  })
  const outline = F.path([...upper, side(end, 1), ...tip, side(end, -1), ...lower.reverse()])
  const crease = (k) => {
    const n = normal(k), d = [Math.cos(a[k]), Math.sin(a[k])], h = wid[k] * 0.32
    return F.path([add(c[k], n, h), add(c[k], d, 0.8), add(c[k], n, -h)])
  }
  const joint = (len) => Math.min(end - 1, Math.round(len))
  return { outline, creases: [crease(joint(lens[0])), crease(joint(lens[0] + lens[1]))] }
}

// ---- right arm: presenting ---------------------------------------------------------------
export const ELBOW = [164, 352]
const FORE = leftward(-8) // the forearm points out, 8 degrees below level
const fUp = [-FORE[1], FORE[0]] // across the forearm, up the screen
const WRIST = add(ELBOW, FORE, 54)
const E = (dx, dy) => [ELBOW[0] + dx, ELBOW[1] + dy]
const MIDFORE = add(ELBOW, FORE, 27)
const M = (dx, dy) => [MIDFORE[0] + dx, MIDFORE[1] + dy]
const cuffBack = add(WRIST, FORE, -10)
const RH = frame(WRIST, 8)
const RF = [
  // index, middle, ring, little: knuckle, direction, curl, phalanges, width, where the sides part
  // Knuckles one finger-width apart and the fingers almost parallel, so they lie side by side, touching
  finger(RH, [40, 8.6], 1.2, 7, [18, 11.5, 9.5], 6, [0, 9]),
  finger(RH, [41.5, 2.5], 0.6, 7, [20, 13, 10.5], 6.2, [9, 9]),
  finger(RH, [40, -3.5], 0, 7, [19, 12.5, 10], 5.8, [9, 9]),
  finger(RH, [36, -8.9], -0.6, 7, [15, 9.5, 8.5], 5, [9, 0]),
]
// The thumb: only its last two joints stand clear of the palm, so it is much
// shorter than the fingers, and slimmer than the old version.
const RT = finger(RH, [15, 10.4], 30, -6, [6, 8, 7], 6.4, [0, 4])

export const ARM = {
  // Upper arm, angled out from the shoulder to the elbow
  armOut: through([[171, 226], [165, 256], [158, 295], [151, 326], [148, 342]]),
  armIn: through([[200, 268], [194, 300], [187, 330], [184, 354]]),
  armFold: through([[182, 292], [184.6, 306], [182, 320]]),
  // Torso side, open below the armpit now the arm stands away from it
  sideLUp: through([[199, 271], [192, 320], [186.5, 389]]),
  // Forearm in its sleeve, and the rib cuff at the wrist
  foreTop: through([[148, 342], M(-4, -12.6), add(cuffBack, fUp, 14)]),
  foreBottom: through([add(cuffBack, fUp, -14), E(-22, 23), E(2, 22), E(15, 14), E(20, 2)]),
  cuffBack: through([add(cuffBack, fUp, 14), add(cuffBack, FORE, 1.4), add(cuffBack, fUp, -14)]),
  cuffFront: through([add(WRIST, fUp, 13), add(WRIST, FORE, 1.2), add(WRIST, fUp, -13)]),
  cuffTop: through([add(WRIST, fUp, 13), add(cuffBack, fUp, 14)]),
  cuffRib: through([add(add(WRIST, FORE, -5), fUp, 13.5), add(WRIST, FORE, -4.2), add(add(WRIST, FORE, -5), fUp, -13.5)]),
  elbowCrease: through([E(-14, -8), E(-6, -2), E(-2, 7)]),
  sleeveFold: through([M(-2, -10), M(1, -1), M(-2, 8)]),
  sleeveFold2: through([E(-4, 21), E(0, 14), E(7, 11)]),
  // The right hand, palm up: the heel and little-finger edge, the thumb's root, the web to the index
  palmEdge: RH.path([[0, -10.4], [12, -13], [24, -13.6], [33, -11.8], [36.4, -11.2]]),
  thumbBase: RH.path([[0, 10.4], [7, 10.8], [13, 11.6]]),
  web: RH.path([[22.6, 12.2], [29, 12.4], [35, 12], [40, 11.8]]),
  thumb: RT.outline,
  fingerIndex: RF[0].outline,
  fingerMiddle: RF[1].outline,
  fingerRing: RF[2].outline,
  fingerLittle: RF[3].outline,
  // Creases: the finger joints, the palm's two main lines, the thumb's joint
  ...Object.fromEntries(RF.flatMap((f, i) => f.creases.map((d, j) => [`crease${i}_${j}`, d]))),
  thumbCrease: RT.creases[0],
  heartLine: RH.path([[38, -10.6], [32, -7], [27, -1], [28.6, 4.6]]),
  lifeLine: RH.path([[33.6, 9.4], [25, 6.4], [17, 3], [9, -1.6]]),
}

// ---- left arm: reserved, hand on the chest -------------------------------------------------
// Everything named `lh...` is in front of the jacket and the upper arm: lines
// behind it are cut where it covers them (OCCLUDERS).
const L_ELBOW = [370, 354]
const L_WRIST = [341, 272]
const LH = frame(L_WRIST, 18)
const lAxis = (() => {
  const d = [L_WRIST[0] - L_ELBOW[0], L_WRIST[1] - L_ELBOW[1]], l = Math.hypot(d[0], d[1])
  return [d[0] / l, d[1] / l]
})()
const lSide = [lAxis[1], -lAxis[0]] // across the forearm, toward the viewer's left
const lCuff = add(L_WRIST, lAxis, -11)
const LF = [
  finger(LH, [37, 7.6], 3, -6, [12, 7.5, 5.5], 5.6, [0, 4]),
  finger(LH, [38.6, 2.5], 0, -6, [13, 8, 6], 5.6, [4, 4]),
  finger(LH, [37, -2.6], -3, -6, [12, 7.5, 5.5], 5.4, [4, 4]),
  finger(LH, [34, -7.6], -6, -6, [9.5, 6, 5], 4.8, [4, 0]),
]
const LT = finger(LH, [10, 9.4], 16, -4, [9, 7.5, 6], 6.6, [0, 5])
const at = (k, s) => add(add(L_ELBOW, lAxis, k), lSide, s)

export const LEFT = {
  // Upper arm, hanging at his side; the forearm hides its lower part
  luOut: through([[368, 226], [377, 262], [383, 300], [387, 335], [389, 356]]),
  luIn: through([[340, 268], [345, 300], [348, 330], [352, 350]]),
  // Forearm sleeve, short as it comes forward and up to the chest, and the elbow under it
  lhForeL: through([at(0, 17), at(30, 16), add(lCuff, lSide, 14)]),
  lhForeR: through([at(0, -17), at(30, -16.4), add(lCuff, lSide, -14)]),
  lhElbow: through([at(0, 17), at(-14, 3), at(-8, -12), at(0, -17)]),
  lhFold: through([at(14, 12), at(20, 2), at(18, -8)]),
  lhCuffBack: through([add(lCuff, lSide, 14), add(lCuff, lAxis, -1.4), add(lCuff, lSide, -14)]),
  lhCuffFront: through([add(add(L_WRIST, lAxis, -2), lSide, 12.5), L_WRIST, add(add(L_WRIST, lAxis, -2), lSide, -12.5)]),
  lhCuffRib: through([add(add(L_WRIST, lAxis, -6.5), lSide, 13.4), add(L_WRIST, lAxis, -6), add(add(L_WRIST, lAxis, -6.5), lSide, -13.4)]),
  // Back of the hand: its two edges, the knuckles, two tendons
  lhTop: LH.path([[0, 9.6], [14, 10.6], [28, 11], [34, 10.4]]),
  lhBottom: LH.path([[0, -9.6], [16, -11.6], [30, -11.8], [33.6, -10.2]]),
  lhKnuckle0: LH.path([[35, 10], [38.6, 8], [38.2, 5.4]]),
  lhKnuckle1: LH.path([[37.4, 4.6], [40.4, 2.6], [39.8, 0.2]]),
  lhKnuckle2: LH.path([[36.6, -0.4], [39, -2.6], [38, -5]]),
  lhKnuckle3: LH.path([[34.6, -5.6], [36.2, -7.6], [34.8, -9.6]]),
  lhTendon0: LH.path([[6, 4], [20, 6], [33, 7.2]]),
  lhTendon1: LH.path([[6, -1], [20, 1], [34, 2.2]]),
  // Fingers, together and curled toward the chest; the thumb along the top, and its nail
  lhIndex: LF[0].outline,
  lhMiddle: LF[1].outline,
  lhRing: LF[2].outline,
  lhLittle: LF[3].outline,
  ...Object.fromEntries(LF.map((f, i) => [`lhJoint${i}`, f.creases[0]])),
  lhThumb: LT.outline,
  lhThumbNail: LH.path([[27.2, 15.4], [29.6, 16.2], [30.6, 18.4]]),
}

/** Regions that hide what is behind them (the left forearm and hand), with the names drawn on top. */
export const OCCLUDERS = [
  { owner: /^lh/, poly: [at(0, 18), add(L_WRIST, lSide, 15), add(L_WRIST, lSide, -15), at(0, -18), at(-14, 0)] },
  {
    owner: /^lh/,
    poly: [[0, 11], [14, 12], [28, 12.4], [37, 12.2], [50, 12], [60, 9], [65, 3], [63, -5], [55, -11.6], [44, -13.4], [30, -13.2], [16, -13], [0, -11]].map(LH.P),
  },
  { owner: /^lh/, poly: [[6, 10], [14, 15.6], [24, 19.6], [31, 21.4], [33, 17.6], [26, 12.6], [16, 10]].map(LH.P) },
]
