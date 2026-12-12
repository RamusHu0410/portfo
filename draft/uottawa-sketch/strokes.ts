import type { Stroke, StrokeGroup } from './sketchStrokes'

/**
 * A fine-line portrait of Ramus in the uOttawa jacket, drawn over
 * Assets/Uottawapic.png. Coordinates sit in that photo's 811x960 pixel space,
 * so any stroke can be checked against the photo. Two changes from the photo:
 * the face is drawn relaxed with a closed, slight smile, and instead of holding
 * a phone he presents with an open palm, toward the page's text on the left.
 *
 * Strokes are listed in drawing order, each with a weight:
 *   'line'  outer contours      'fine'  features and inner edges
 *   'soft'  hair strands, creases and folds, in the lighter colour
 * The timing is worked out below from each stroke's length.
 */
type Weight = 'line' | 'fine' | 'soft'

const STROKES: readonly (readonly [Weight, string])[] = [
  // Head: outline with a few tufts breaking it
  ['line', 'M219,247 Q214,237 214,226 Q212,214 217,204 Q219,197 224,192 Q228,186 235,182 Q241,177 249,175 Q256,172 264,172 Q272,170 280,172 Q290,173 298,178 Q306,182 311,190 Q317,198 318,209 Q320,219 319,230 Q318,240 316,248'],
  ['fine', 'M235,182 Q236,177 241,175'],
  ['fine', 'M264,172 Q267,167 273,168'],
  ['fine', 'M298,178 Q302,174 307,176'],
  ['fine', 'M224,192 Q222,187 225,183'],
  // Face
  ['line', 'M231,257 Q231,276 236,289 Q242,303 252,312 Q261,320 272,321 Q285,320 295,310 Q304,299 308,286 Q312,272 313,258'],
  // Hair: fringe in clumps, the hairline they fall to, texture over the crown
  ['fine', 'M228,240 Q229,231 234,225 Q238,221 242,224 Q246,217 252,215 Q257,214 260,217 Q266,211 274,211 Q280,211 283,214 Q290,211 297,214 Q303,217 307,223 Q312,231 314,244'],
  ['soft', 'M236,200 Q241,212 242,223'],
  ['soft', 'M251,194 Q258,205 259,216'],
  ['soft', 'M268,193 Q278,201 282,213'],
  ['soft', 'M286,196 Q295,203 298,213'],
  ['soft', 'M226,214 Q229,222 230,231'],
  ['soft', 'M303,204 Q309,213 310,224'],
  ['soft', 'M226,200 Q228,192 234,188'],
  ['soft', 'M240,186 Q250,180 262,179'],
  ['soft', 'M248,190 Q258,186 268,187'],
  ['soft', 'M270,178 Q284,178 296,186'],
  ['soft', 'M276,186 Q288,188 296,196'],
  ['soft', 'M302,192 Q310,200 312,212'],
  ['soft', 'M218,232 Q220,240 222,246'],
  ['soft', 'M315,232 Q315,240 314,247'],
  // Ears
  ['line', 'M230,250 Q224,243 219,246 Q215,251 216,259 Q217,268 222,273 Q227,278 233,274'],
  ['soft', 'M224,252 Q220,257 222,264 Q224,269 228,270'],
  ['line', 'M313,253 Q318,249 320,254 Q321,262 317,268 Q315,271 312,270'],
  // Brows
  ['fine', 'M240,236 Q248,231 257,231 Q264,231 269,234'],
  ['soft', 'M242,234 Q252,229 266,232'],
  ['fine', 'M286,234 Q295,231 303,232 Q308,233 311,236'],
  ['soft', 'M288,232 Q298,229 309,234'],
  // Glasses: thin metal frames, flat across the top, rounder below
  ['fine', 'M230,242 Q230,239 235,239 L273,239 Q278,239 278,244 Q278,252 274,257 Q271,260 263,260 L243,260 Q234,260 231,254 Q230,249 230,242 Z'],
  ['fine', 'M284,244 Q284,240 289,240 L309,240 Q314,240 314,244 Q314,252 311,257 Q308,261 302,261 L293,261 Q287,261 285,256 Q284,251 284,244 Z'],
  ['fine', 'M278,245 Q281,242 284,245'],
  ['fine', 'M230,243 L218,246'],
  ['fine', 'M314,244 L317,246'],
  ['soft', 'M275,252 Q276,256 274,258'],
  ['soft', 'M287,253 Q286,257 288,259'],
  // Eyes: lash line, lid crease, lower lid, iris under the lid, pupil
  ['fine', 'M249,249 Q254,244.5 261,244 Q268,244 273,248.5'],
  ['soft', 'M251,245.5 Q257,241.5 264,241.5 Q269,242 271.5,244.5'],
  ['soft', 'M251,250.5 Q257,253 263,253 Q268,252.5 271.5,250'],
  ['fine', 'M256.8,245 Q255.6,252 261,252.6 Q266.4,252 265.2,245'],
  ['soft', 'M257.6,246.4 L264.4,246.4'],
  ['soft', 'M257.2,248 L259.6,248'],
  ['soft', 'M262.4,248 L264.8,248'],
  ['line', 'M260.3,248.8 L261.7,248.8'],
  ['fine', 'M286.5,249.5 Q291,245.5 297,245 Q303,245 306.5,249.5'],
  ['soft', 'M288.5,246.5 Q294,242.5 300,242.5 Q304.5,243 306.5,245.5'],
  ['soft', 'M288.5,251.5 Q294,254 300,254 Q304,253.5 306,251'],
  ['fine', 'M293,246 Q292,252.5 297,253.2 Q302,252.5 301,246'],
  ['soft', 'M293.6,247.4 L300.4,247.4'],
  ['soft', 'M293.2,249 L295.6,249'],
  ['soft', 'M298.4,249 L300.8,249'],
  ['line', 'M296.3,249.8 L297.7,249.8'],
  // Nose: bridge shadow, wings, nostrils
  ['soft', 'M276,252 Q275,259 274,264'],
  ['soft', 'M272.5,265 Q269.5,269 272.5,272.5'],
  ['soft', 'M287.5,265 Q290.5,269 287.5,272.5'],
  ['fine', 'M273.5,272.5 Q276,270.5 278.5,272.5'],
  ['fine', 'M281.5,272.5 Q284,270.5 286.5,272.5'],
  ['soft', 'M277,269 Q280,271 283,269'],
  // Mouth: closed, corners lifted a little
  ['soft', 'M267,282 Q272,280.5 276,281.5 Q278,281 280,281.5 Q285,280.5 288,282'],
  ['fine', 'M263,283.5 Q270,286 277,285.5 Q284,286 290.5,283'],
  ['soft', 'M270,290 Q277,292.5 284,290'],
  // Neck and T-shirt collar
  ['line', 'M243,305 Q244,318 241,330'],
  ['line', 'M302,300 Q300,314 304,327'],
  ['fine', 'M236,328 Q268,344 305,327'],
  ['soft', 'M240,331 Q268,349 301,330'],
  // Jacket: stand-up collar, open front, shoulders, seams and folds
  ['line', 'M236,328 Q226,330 220,338 Q214,348 214,362'],
  ['line', 'M305,327 Q316,330 322,340 Q326,350 325,362'],
  ['fine', 'M224,345 Q212,385 206,470'],
  ['soft', 'M216,372 Q210,410 209,470'],
  ['fine', 'M316,343 Q328,385 334,470'],
  ['soft', 'M324,372 Q331,410 331,470'],
  ['line', 'M236,331 Q205,339 180,353 Q160,365 155,382 Q152,391 153,398'],
  ['soft', 'M214,345 Q196,370 186,400'],
  ['line', 'M305,330 Q332,335 352,346 Q370,357 377,378 Q383,400 385,430 L387,470'],
  ['soft', 'M326,345 Q345,368 352,395'],
  ['soft', 'M352,402 Q356,428 357,470'],
  ['soft', 'M190,430 Q194,450 193,470'],
  // Right sleeve, from the elbow at his side up to the cuff
  ['fine', 'M158.4,396.7 Q138.1,397.4 123.1,411'],
  ['line', 'M158.4,396.7 Q163.2,403.4 167.9,412.3 Q172.6,421.2 179.1,434.7 Q185.7,448.3 201.6,485'],
  ['line', 'M123.1,411 Q125,421 127.8,430.6 Q130.7,440.3 135,453.6 Q139.3,467 153.4,504.5'],
  ['soft', 'M161,403.2 Q141.5,405.7 125.8,417.5'],
  ['soft', 'M168.9,422.7 Q160.5,436.8 151.3,451.4'],
  ['soft', 'M181.2,447.9 L175.5,463.2'],
  // Open hand, palm up, presenting to the left: outline, fingers, creases
  ['line', 'M143.2,390.9 Q133.7,386 127.8,383.5 Q122,381 117.4,379.9 Q112.8,378.9 107.7,377.7 Q102.6,376.4 97.9,375.6 Q93.2,374.8 90.5,374.7 Q87.8,374.6 86.8,375.3 Q85.8,376 86.3,376.9 Q86.9,377.8 87.8,378.2 Q88.8,378.7 86.2,378.2 Q83.6,377.7 81.7,377.8 Q79.7,377.9 78.8,378.7 Q77.9,379.5 78,380.8 Q78.2,382.1 79.3,382.8 Q80.3,383.5 78.5,383.3 Q76.6,383.2 75.3,384 Q73.9,384.8 74,386.2 Q74,387.7 75.4,388.7 Q76.9,389.7 76.5,390.2 Q76.1,390.7 75.7,391.8 Q75.3,392.9 75.9,394.1 Q76.4,395.3 78.2,396.4 Q80.1,397.5 84.6,399 Q89.1,400.5 93,402 Q97,403.4 98.9,404.4 Q100.8,405.4 98.4,406.1 Q96,406.9 93,407.9 Q89.9,408.9 87.3,409.8 Q84.6,410.6 83.3,411.4 Q82,412.2 82.6,413.6 Q83.2,415 85.3,415.4 Q87.4,415.8 91.7,415.3 Q95.9,414.9 101.5,414.4 Q107.1,414 113.2,413.5 Q119.3,413.1 123.7,413.1 Q128.1,413 133.5,413.2'],
  ['fine', 'M88.8,378.7 Q98.9,381.7 107.9,384.5'],
  ['fine', 'M80.3,383.5 Q92.9,387.3 105,390.9'],
  ['fine', 'M76.9,389.7 Q90,393.7 103.1,397.5'],
  ['soft', 'M96.2,375.7 Q94.9,378.1 94.9,380.1'],
  ['soft', 'M90.7,379.8 Q88.9,383 89,385.6'],
  ['soft', 'M87.7,386.3 Q86,389.2 86.1,392'],
  ['soft', 'M87.8,393.6 Q86.3,395.9 86.2,399'],
  ['soft', 'M110.6,378.7 Q106.3,388 105.4,393.2 Q104.5,398.4 101.7,404.1'],
  ['soft', 'M118.6,381.2 Q118.5,389.3 116.1,391.9 Q113.8,394.5 108.4,397.9'],
  ['soft', 'M102.6,406.6 Q113.2,404.1 117.6,402.1 Q122,400.1 125.7,394.6'],
  ['soft', 'M104.8,410.5 Q117.2,409.1 122.8,408.8 Q128.3,408.5 135.1,407.7'],
  ['soft', 'M92.4,410 Q90.5,412.5 90.7,415.6'],
]

/** Stroke width for each weight, and which colour it takes. */
const WIDTH: Record<Weight, number> = { line: 1.3, fine: 0.9, soft: 0.6 }

/** Seconds of pen travel per unit of length, and the pause between strokes. */
const PACE = 0.011
const GAP = 0.03

/** A stroke's length, measured along the points in its path. */
function length(d: string) {
  const nums = d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? []
  let total = 0
  for (let i = 2; i + 1 < nums.length; i += 2) {
    total += Math.hypot(nums[i] - nums[i - 2], nums[i + 1] - nums[i - 1])
  }
  return total
}

function build(): StrokeGroup[] {
  const strokes: Record<Weight, Stroke[]> = { line: [], fine: [], soft: [] }
  let clock = 0.6
  for (const [weight, d] of STROKES) {
    const duration = Math.max(0.1, length(d) * PACE)
    strokes[weight].push([d, +duration.toFixed(2), +clock.toFixed(2)])
    clock += duration * 0.8 + GAP
  }
  return (['line', 'fine', 'soft'] as const).map((weight) => ({
    tone: weight === 'soft' ? 'soft' : 'ink',
    width: WIDTH[weight],
    strokes: strokes[weight],
  }))
}

export const UOTTAWA_SKETCH = {
  /** The bust and the presenting hand, with a little margin. */
  viewBox: '52 148 340 340',
  groups: build(),
  /** The jacket runs off the bottom edge, so its lines fade out. */
  fade: true,
}
