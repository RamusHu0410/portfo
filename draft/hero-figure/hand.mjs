// Builds the presenting hand for src/heroFigureArt.ts.
// The hand is drawn in its own frame, then turned and placed at the wrist:
//   u runs from the wrist toward the fingertips, v across the hand (thumb side +).
// It is the figure's right hand, palm up and tipped toward the viewer, fingers
// pointing out to his right (the viewer's left), so the thumb sits on top.
const WRIST = [79, 344]
const ANGLE = 12 // degrees the fingers point above horizontal
const a = (ANGLE * Math.PI) / 180
const U = [-Math.cos(a), -Math.sin(a)]
const N = [Math.sin(a), -Math.cos(a)]
const P = ([u, v]) => [WRIST[0] + u * U[0] + v * N[0], WRIST[1] + u * U[1] + v * N[1]]
const f = (p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`

/** A smooth path through points: each inner point is a control, the curve passes the midpoints. */
function smooth(pts, close = false) {
  const q = pts.map(P)
  if (q.length === 2) return `M${f(q[0])} L${f(q[1])}`
  let d = `M${f(q[0])}`
  for (let i = 1; i < q.length - 1; i++) {
    const end = i === q.length - 2 ? q[i + 1] : [(q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2]
    d += ` Q${f(q[i])} ${f(end)}`
  }
  return close ? d + ' Z' : d
}

const out = {
  // Outline: heel of the palm along the bottom, round the four fingertips, then the thumb.
  outline: smooth([
    [0, -10], [9, -11.6], [19, -13], [32, -12.6], [42, -11.2],
    [50, -11.6], [57, -11], [62.5, -9.6], [64.2, -7.4], [62.4, -5.6],
    [66, -6], [70.6, -4.6], [72.6, -2.4], [71, -0.6],
    [75, -0.4], [78.4, 1.6], [79, 3.8], [76.8, 5.2],
    [76, 6.8], [76.2, 8.9], [74, 10.4], [67, 10.7], [57, 10.1], [47, 9.8],
    [41, 10.4], [36, 12.2],
    [42, 13.8], [48, 15.4], [51.4, 16.8], [50, 18.8], [41, 18.6], [30, 16.6], [18, 13.4], [8, 10.4], [0, 9.4],
  ]),
  // Where the fingers lie against each other.
  fingerGaps: [
    smooth([[62.4, -5.6], [54, -5.8], [46, -6.2]]),
    smooth([[71, -0.6], [60, -0.8], [48, -1.2]]),
    smooth([[76.8, 5.2], [64, 5], [50, 4.6]]),
  ],
  // Finger joints, palm lines and the wrist crease.
  creases: [
    smooth([[55, -10.8], [55.6, -8.4], [55, -6.2]]),
    smooth([[61, -5.4], [61.6, -3], [61, -1]]),
    smooth([[65, -0.2], [65.6, 2.4], [65, 4.8]]),
    smooth([[64, 5.6], [64.6, 8], [64, 10.4]]),
    smooth([[37, 13], [27, 7], [21, 0], [19, -6]]),
    smooth([[44, -8.6], [36, -4], [30, 2], [27, 6]]),
    smooth([[5, -9], [6.6, 0], [5, 8.6]]),
    smooth([[33, 16.4], [36, 15.2], [38.6, 15.8]]),
  ],
}
console.log(JSON.stringify(out, null, 2))
