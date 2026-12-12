// Guide contours for the head and the presenting arm, used by sketch.mjs.
//
// FACE: measured on Assets/Face2.png and mapped into the figure's head space:
//   X = 270 + (x - 142) * 0.446,  Y = 40 + (y - 293) * 0.446
// (Face2's hair top y=293, chin y=573, face centre x=142 -> crown 40, chin 165, centre 270).
// What it carries from the photo: hair fuller than the face, soft rather than
// spiky, with a fringe falling in clumps toward the glasses; glasses sitting low,
// with the narrow, smiling eyes near their top rim; a wide nose; a closed,
// wide smile; a jaw that narrows to the chin; ears out at glasses height.
//

// ---- the hair -------------------------------------------------------------------------
// Traced from Assets/Face2.png (photo pixels, mapped by `photo` below). The hair
// is only a little wider than the face, tousled on top with a tuft standing up
// on his left, and comes down over the temples to the tops of the ears. The
// fringe ends in uneven points well above the brows, so a strip of forehead
// shows. Strands flow out from a crown left of centre: down and out to his
// right, straight down over the forehead, down and out to his left. The crown
// catches the light in the photo, so it is drawn lighter.
const pt = (p) => `${+p[0].toFixed(1)},${+p[1].toFixed(1)}`
const photo = ([x, y]) => [270 + (x - 142) * 0.446, 40 + (y - 293) * 0.446]
/** A smooth path through absolute points (each inner point a control, passing the midpoints). */
function through(q) {
  let d = `M${pt(q[0])}`
  for (let i = 1; i < q.length - 1; i++) {
    const end = i === q.length - 2 ? q[i + 1] : [(q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2]
    d += ` Q${pt(q[i])} ${pt(end)}`
  }
  return d
}
// Outer edge, from beside his right ear, over the top, to beside his left ear
const OUTLINE = [
  [40, 472], [36, 445], [37, 418], [41, 393], [48, 370], [57, 350], [68, 333], [80, 322], [94, 313], [108, 305],
  [120, 299], [130, 294], [142, 297], [152, 296], [163, 302], [176, 306], [190, 311], [200, 307], [208, 304],
  [214, 311], [222, 322], [231, 338], [239, 357], [245, 378], [249, 402], [251, 428], [250, 452], [247, 472],
].map(photo)
// Inner edge, back the other way: down his left temple, the fringe's points, his right temple
const INNER = [
  [226, 472], [223, 448], [219, 424], [213, 404], [206, 390], [199, 378], [193, 386], [187, 377], [180, 384],
  [173, 374], [167, 388], [160, 376], [154, 386], [147, 374], [139, 384], [132, 372], [126, 393], [120, 373],
  [112, 382], [104, 372], [97, 380], [90, 374], [83, 383], [77, 392], [72, 405], [67, 425], [63, 448], [61, 472],
].map(photo)
const HAIR_AREA = [...OUTLINE, ...INNER]
function inside([x, y]) {
  let c = false
  for (let i = 0, j = HAIR_AREA.length - 1; i < HAIR_AREA.length; j = i++) {
    const [xi, yi] = HAIR_AREA[i], [xj, yj] = HAIR_AREA[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c
  }
  return c
}

const HAIR = {
  hairOutline: through(OUTLINE),
  // The inner edge, whole: down his left temple, along the fringe's points, up his right temple
  hairInner: through(INNER),
  hairShade: `${through(OUTLINE)} L${pt(INNER[0])} ${through(INNER).replace(/^M[^ ]+ /, '')} Z`,
}

// The way the hair grows at a point: out from the crown, pulled down by its weight.
const CROWN = photo([138, 300])
const HIGHLIGHT = photo([128, 314])
function flow([x, y]) {
  const rx = x - CROWN[0], ry = y - CROWN[1], r = Math.hypot(rx, ry) || 1
  const dx = (rx / r) * 0.6, dy = (ry / r) * 0.6 + 0.72
  const l = Math.hypot(dx, dy)
  return [dx / l, dy / l]
}
export const HAIR_TEXTURE = []
for (let row = 0, y0 = 34; y0 < 118; row++, y0 += 6.5) {
  for (let i = 0, x = 218 + (row % 2) * 1.8; x < 322; i++, x += 3.6) {
    const n = i * 7 + row * 3
    const start = [x + (n % 3) * 0.6, y0 + (n % 4) * 0.7]
    if (!inside(start)) continue
    const lit = Math.hypot(start[0] - HIGHLIGHT[0], start[1] - HIGHLIGHT[1])
    if (lit < 4) continue // the brightest part of the crown is left bare
    const len = 18 + (n % 5) * 3.6
    const pts = [start]
    for (let s = 0; s < len; s += 0.8) {
      const p = pts[pts.length - 1], d = flow(p), q = [p[0] + d[0] * 0.8, p[1] + d[1] * 0.8]
      if (!inside(q)) break
      pts.push(q)
    }
    if (pts.length < 6) continue
    const q = [pts[0], pts[Math.floor(pts.length / 4)], pts[Math.floor(pts.length / 2)], pts[Math.floor((3 * pts.length) / 4)], pts[pts.length - 1]]
    const weight = lit < 10 || n % 3 !== 0 ? 'detail' : 'clothing'
    HAIR_TEXTURE.push([weight, through(q)])
  }
}
// The fringe's points: each clump drawn as three strands that come together at its tip
const TIPS = [[193, 386], [180, 384], [167, 388], [154, 386], [139, 384], [126, 393], [112, 382], [97, 380], [83, 383]]
TIPS.forEach(([x, y], i) => {
  const tip = photo([x, y - 1.5])
  for (const [k, dx] of [[0, -5], [1, 0], [2, 5]]) {
    const top = photo([x + dx - 2 + (i % 2) * 3, y - 30 - ((i + k) % 3) * 5])
    const mid = [(top[0] + tip[0]) / 2 + (k - 1) * 0.6, (top[1] + tip[1]) / 2]
    HAIR_TEXTURE.push([k === 1 ? 'clothing' : 'detail', `M${pt(top)} Q${pt(mid)} ${pt(tip)}`])
  }
})
export const FACE = {
  ...HAIR,
  // Shirt collar (Face2.png): a band behind the neck, and two pointed leaves
  // spreading down over the chest, open at the throat
  collarBandL: 'M246.2,163 Q244.6,168.6 245.6,173.6', collarBandR: 'M295.4,160.6 Q297.4,166 296.8,171.2',
  collarLeafL: 'M245.6,173.6 Q246.4,190 250.4,212.6 Q259,202 270.2,189.4 Q262.4,183 254.6,176.4',
  collarLeafR: 'M296.8,171.2 Q296.6,188 292.4,212 Q282.6,201 271.6,189.4 Q279.4,182.6 287,175.4',
  // The jacket's neckline, running behind the collar to meet it
  jacketNeckL: 'M222,182 Q233,177 245.8,175.4', jacketNeckR: 'M320,182 Q309,175.6 296.8,173.2',
  placket: 'M270.8,191 Q271.4,214 270.6,240', button: 'M268.6,206.4 Q270.4,205.4 272.2,206.6',  // Face
  jaw: 'M235.3,112.3 Q235,122 235.7,131 Q237.2,141 240.1,148.8 Q244.6,155.4 251.3,159 Q258.6,163.6 266.9,164.9 Q275,165.6 282.5,163.5 Q288.4,161.2 292.3,157.7 Q297.6,151.8 301.2,144.4 Q303.4,138 303.9,131 Q304.6,121 304.8,112.3',
  earL: 'M233.4,108.7 Q228.4,108 225.4,110.9 Q222.6,114.4 223.6,118.9 Q224.4,124 226.7,127.9 Q229.6,131.6 234.3,132.3',
  earLin: 'M229.4,114 Q227.2,118 228.6,123.2',
  earR: 'M304.8,108.2 Q308.6,107.8 311,110 Q313.4,114 312.8,119 Q312.2,124 310.1,127.9 Q307.8,131 304.8,131.4',
  neckL: 'M246.6,154.6 Q247,163 244,172.6', neckR: 'M294.8,152.2 Q293.6,161 296.9,170',
  // Brows: only the ends that show under the fringe
  browL: 'M246,101.6 Q251,99.4 256.6,99.8', browR: 'M282,99.8 Q288,99 293.6,100.6',
  // Glasses: flat tops, rounder lower corners, sitting low on the nose
  lensL: 'M237.9,107 Q237.9,105.6 239.6,105.6 L262.2,105.6 Q263.8,105.6 263.8,107.4 Q263.8,116 261.4,120.6 Q259.6,123.4 254,123.4 L245,123.4 Q240,123.4 238.8,119.6 Q237.9,115 237.9,107 Z',
  lensR: 'M273.6,107.4 Q273.6,105.8 275.4,105.8 L301.8,105.8 Q303.5,105.8 303.5,107.4 Q303.5,115 301.6,119.8 Q300,123 294,123 L281.6,123 Q276.4,123 275,119.4 Q273.6,115 273.6,107.4 Z',
  bridge: 'M263.8,108.6 Q268.7,106.6 273.6,108.6',
  templeL: 'M237.9,107.6 L233,108.8',
  // Eyes: narrow, smiling, high in the lenses
  lidL: 'M246.4,112.4 Q250.6,109.4 255,109.6 Q258.8,109.8 261,112',
  pupilL: 'M253.6,110.6 Q254.2,112.2 255.6,112.4',
  lowL: 'M249,113.6 Q253.6,115.2 258.4,113.8',
  lidR: 'M280.6,112.4 Q285,109.6 289.4,109.6 Q293.8,109.8 296.6,112.6',
  pupilR: 'M287.6,110.8 Q288.2,112.4 289.6,112.6',
  // Nose (traced on Face2): the bridge's sides, each nostril wing curling in to
  // its nostril, the two nostrils, and the base between them
  noseSideL: through([[130, 466], [128.4, 474], [127.2, 481]].map(photo)),
  noseSideR: through([[154, 466], [155.4, 473], [156.2, 479]].map(photo)),
  noseWingL: through([[125, 483.6], [117.6, 489.6], [119.4, 497.6], [124.6, 501], [131, 498.4]].map(photo)),
  noseWingR: through([[159.6, 483.6], [167.4, 489.6], [165.6, 497.6], [160.6, 500.8], [154.4, 498.2]].map(photo)),
  nostrilL: through([[127, 494.6], [131.4, 491.8], [136.6, 495.2]].map(photo)),
  nostrilR: through([[149.6, 495], [154.8, 491.8], [160.2, 495]].map(photo)),
  noseBase: through([[136.2, 498.2], [142, 501], [148.2, 498.4]].map(photo)),
  // Mouth (traced on Face2): closed and wide, the corners lifted a little. The
  // line where the lips meet; the upper lip with its dip at the centre; the
  // fuller lower lip; a tick at each corner; the groove above the lip
  mouth: through([[109, 519.4], [117, 521.8], [128, 523.2], [140, 522.6], [152, 522.8], [163, 521.4], [173, 517.8]].map(photo)),
  upperLip: through([[117, 516.6], [126, 513.4], [134.6, 511.2], [142, 513.2], [149.4, 511.2], [158, 513.2], [168, 516]].map(photo)),
  lowerLip: through([[123, 530], [132, 534], [141, 535.4], [150, 534.4], [159, 530.6]].map(photo)),
  cornerL: through([[106.4, 516.4], [107.6, 519.4], [110.4, 520.6]].map(photo)),
  cornerR: through([[171.6, 519], [174.6, 516.8], [175.4, 513.6]].map(photo)),
  philtrum: through([[140.2, 504], [139.6, 508], [140.4, 511.4]].map(photo)),}

// ---- the arms and hands are in arms.mjs ----
export { ARM, ELBOW, LEFT, OCCLUDERS } from './arms.mjs'
