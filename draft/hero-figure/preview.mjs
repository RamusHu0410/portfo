// Writes draft/hero-figure/figure.json from src/heroFigureArt.ts, for preview.ps1.
//   node draft/hero-figure/preview.mjs
import { writeFileSync } from 'node:fs'
import { FIGURE, FIGURE_VIEWBOX } from '../../src/heroFigureArt.ts'

const parts = []
for (const g of FIGURE)
  for (const [weight, d, press] of [...(g.texture ?? []), ...g.parts, ...(g.gesture ?? [])]) parts.push({ group: g.id, weight, d, press: press ?? null })
const shades = [] // the hair's grey is off (FIGURE_STYLE.hairShade = 0)
writeFileSync(new URL('./figure.json', import.meta.url), JSON.stringify({ viewBox: FIGURE_VIEWBOX, shades, parts }))
console.log(`${parts.length} parts`)
