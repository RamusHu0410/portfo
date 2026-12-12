/**
 * The line art for <HeroFigure>: Ramus standing, full length, in the zip-up
 * fleece, white T-shirt and wide black trousers from Assets/Uottawapic.png. His
 * left hand rests in the jacket pocket; his right hand is open, palm up, turned
 * toward the page's text as if introducing it.
 *
 * Coordinates sit in a 460x960 box (FIGURE_VIEWBOX). The face was traced from
 * the photo and scaled in; the body below the chest is drawn to a 7-head
 * standing figure, since the photo is a mirror selfie cut off at the knees.
 *
 * Every part is [weight, path]. The weight picks its stroke width and opacity
 * from FIGURE_STYLE in HeroFigure.tsx:
 *   silhouette  outer contours        clothing  seams, hems, collar, cuffs
 *   features    face and glasses      detail    folds, hair strands, creases
 * Paths use only M, L, Q and Z, so they are easy to nudge by hand.
 */
export type Weight = 'silhouette' | 'clothing' | 'features' | 'detail'
export type Part = readonly [Weight, string]
export type FigureGroup = {
  id: 'head' | 'hair' | 'upper-body' | 'arms' | 'lower-body' | 'clothing-details'
  parts: readonly Part[]
  /** The presenting forearm and hand: drawn with the arms, and the only part that moves when idle. */
  gesture?: readonly Part[]
}

export const FIGURE_VIEWBOX = '0 0 460 960'
/** The elbow the presenting forearm turns about when idle, in viewBox units. */
export const GESTURE_PIVOT = [166, 360] as const

/** Moves a path by (dx, dy), so one drawing can be placed twice. */
function shift(d: string, dx: number, dy = 0) {
  let i = 0
  return d.replace(/-?\d+(\.\d+)?/g, (n) => {
    const v = Number(n) + (i++ % 2 === 0 ? dx : dy)
    return String(Math.round(v * 10) / 10)
  })
}

/** A sneaker seen from the front, toe toward the viewer; `dx` places it under a trouser leg. */
function shoe(dx: number, dy = 0): Part[] {
  return [
    ['silhouette', shift('M300,888 Q288,898 287,910 Q287,922 304,923 L344,923 Q360,922 360,910 Q359,897 349,888', dx, dy)],
    ['clothing', shift('M288,914 Q323,920 359,914', dx, dy)],
    ['detail', shift('M299,904 Q323,897 348,904', dx, dy)],
    ['detail', shift('M314,893 L332,893', dx, dy)],
  ]
}

export const FIGURE: readonly FigureGroup[] = [
  {
    id: 'head',
    parts: [
      // Jaw, ears, neck
      ['silhouette', 'M235.6,111.3 Q235.6,127.3 239.8,138.2 Q244.9,149.9 253.3,157.5 Q260.8,164.2 270,165 Q280.9,164.2 289.3,155.8 Q296.9,146.6 300.2,135.6 Q303.6,123.9 304.4,112.2'],
      ['silhouette', 'M234.8,105.4 Q229.8,99.6 225.6,102.1 Q222.2,106.3 223.1,113 Q223.9,120.5 228.1,124.7 Q232.3,128.9 237.3,125.6'],
      ['detail', 'M229.8,108 Q226.4,112.2 228.1,118 Q229.8,121.4 232.3,122.2'],
      ['silhouette', 'M304.4,108 Q308.6,104.6 310.3,108.8 Q311.1,115.5 307.8,120.5 Q306.1,123.1 303.6,122.2'],
      ['silhouette', 'M245.7,151.6 Q246.5,162.5 244,172.6'],
      ['silhouette', 'M295.2,147.4 Q293.5,159.1 296.9,170'],
      ['detail', 'M262,171 Q270,175 279,171'],
      // Brows
      ['features', 'M243.2,93.7 Q249.9,89.5 257.4,89.5 Q263.3,89.5 267.5,92'],
      ['features', 'M281.8,92 Q289.3,89.5 296,90.3 Q300.2,91.2 302.8,93.7'],
      // Eyes: lid, crease, lower lid, iris, pupil
      ['features', 'M250.7,104.6 Q254.9,100.8 260.8,100.4 Q266.7,100.4 270.9,104.2'],
      ['detail', 'M252.4,101.7 Q257.4,98.3 263.3,98.3 Q267.5,98.7 269.6,100.8'],
      ['detail', 'M253.3,106.3 Q257.4,108 262.5,108 Q266.7,107.5 269.2,105.9'],
      ['features', 'M257.3,101.2 Q256.3,107.1 260.8,107.6 Q265.3,107.1 264.3,101.2'],
      ['features', 'M260.4,104.4 L261.2,104.4'],
      ['features', 'M282.2,105 Q286,101.7 291,101.2 Q296,101.2 299,105'],
      ['detail', 'M283.9,102.5 Q288.5,99.1 293.5,99.1 Q297.3,99.6 299,101.7'],
      ['detail', 'M284.3,107.1 Q288.5,108.8 293.5,108.8 Q296.9,108.4 298.6,106.7'],
      ['features', 'M287.7,102.1 Q286.8,107.5 291,108.1 Q295.2,107.5 294.4,102.1'],
      ['features', 'M290.6,104.9 L291.4,104.9'],
      // Glasses: thin metal frames
      ['features', 'M234.8,98.7 Q234.8,96.2 239,96.2 L270.9,96.2 Q275.1,96.2 275.1,100.4 Q275.1,107.1 271.7,111.3 Q269.2,113.8 262.5,113.8 L245.7,113.8 Q238.2,113.8 235.6,108.8 Q234.8,104.6 234.8,98.7 Z'],
      ['features', 'M280.1,100.4 Q280.1,97.1 284.3,97.1 L301.1,97.1 Q305.3,97.1 305.3,100.4 Q305.3,107.1 302.8,111.3 Q300.2,114.7 295.2,114.7 L287.7,114.7 Q282.6,114.7 280.9,110.5 Q280.1,106.3 280.1,100.4 Z'],
      ['features', 'M275.1,101.2 Q277.6,98.7 280.1,101.2'],
      ['features', 'M234.8,99.6 L224.7,102.1'],
      ['features', 'M305.3,100.4 L307.8,102.1'],
      // Nose
      ['detail', 'M273.4,108 Q272.6,113.8 271.3,118'],
      ['features', 'M270.5,118.9 Q267.9,122.2 270.9,124.7'],
      ['features', 'M283,118.9 Q285.6,122.2 282.6,124.7'],
      ['features', 'M272.1,124.6 Q274.2,123.2 276.7,124.4 Q279.3,123.2 281.4,124.6'],
      // Mouth: closed, a slight smile
      ['detail', 'M265.8,132.3 Q270,131 273.4,131.9 Q275.1,131.5 276.7,131.9 Q280.9,131 283.5,132.3'],
      ['features', 'M262.5,133.5 Q268.4,135.8 274.2,135.4 Q280.1,135.8 285.6,133.1'],
      ['features', 'M261.4,132.4 Q262,133.6 263.2,134'],
      ['features', 'M285.2,133.3 Q286.2,132.8 286.6,131.8'],
      ['detail', 'M268.4,139.6 Q274.2,141.7 280.1,139.6'],
    ],
  },
  {
    id: 'hair',
    parts: [
      // Outline of the head over the hair, then the fringe it falls to
      ['silhouette', 'M225.6,102.9 Q221.4,94.5 221.4,85.3 Q219.7,75.2 223.9,66.8 Q225.6,61 229.8,56.8 Q233.1,51.7 239,48.4 Q244,44.2 250.7,42.5 Q256.6,40 263.3,40 Q270,38.3 276.7,40 Q285.1,40.8 291.8,45 Q298.6,48.4 302.8,55.1 Q307.8,61.8 308.6,71 Q310.3,79.4 309.5,88.7 Q308.6,97.1 307,103.8'],
      ['features', 'M233,98 Q233.5,88 239.5,83 Q242,85 243.5,88 Q247,79 255.5,76.5 Q258.5,78.5 260,81.5 Q266,74 275,73.5 Q278,75.5 279,78.5 Q287,74.5 294,78.5 Q300.5,83 303.5,91 Q305,95.5 305.3,100.4'],
      // Strands, following the way the hair grows
      ['detail', 'M245,52 Q256,46 268,46'],
      ['detail', 'M277,46 Q290,49 299,58'],
      ['detail', 'M231,66 Q235,75 235,84'],
      ['detail', 'M301,64 Q305,73 305,83'],
      ['detail', 'M251,58 Q260,63 263,72'],
      ['detail', 'M281,55 Q289,62 291,72'],
      ['detail', 'M240,62 Q246,68 247,78'],
      ['detail', 'M267,54 Q273,60 274,69'],
    ],
  },
  {
    id: 'upper-body',
    parts: [
      // Shoulders, from the collar out to where the sleeves begin
      ['silhouette', 'M222,182 Q200,189 184,202 Q174,211 171,226'],
      ['silhouette', 'M320,182 Q342,189 357,202 Q366,211 368,226'],
      // Stand-up collar, worn open
      ['clothing', 'M222,182 Q228,167 239,160'],
      ['clothing', 'M320,182 Q313,167 302,158'],
      ['clothing', 'M239,160 Q244,177 252,198'],
      ['clothing', 'M302,158 Q297,176 290,198'],
      // T-shirt neckline and its rib
      ['clothing', 'M245,173 Q270,192 296,171'],
      ['detail', 'M248,178 Q270,197 293,176'],
      // Open jacket front, down to the hem
      ['clothing', 'M252,198 Q245,300 240,490'],
      ['clothing', 'M290,198 Q298,300 304,490'],
      // Torso sides where the arms do not cover them
      ['silhouette', 'M186,390 Q183,440 187,488'],
      ['silhouette', 'M356,420 Q355,455 350,488'],
      // Hem band, and the T-shirt hanging just below it
      ['silhouette', 'M187,488 Q213,494 240,491'],
      ['silhouette', 'M304,491 Q328,494 350,488'],
      ['clothing', 'M240,492 Q272,501 304,492'],
    ],
  },
  {
    id: 'arms',
    parts: [
      // Right arm (viewer's left): upper arm, down to the elbow
      ['silhouette', 'M171,226 Q164,262 160,300 Q157,322 158,335'],
      ['silhouette', 'M200,268 Q194,292 192,318 Q190,350 182,382'],
      ['detail', 'M176,298 Q183,316 179,334'],
      // Left arm (viewer's right): relaxed, hand in the jacket pocket
      ['silhouette', 'M368,226 Q375,262 379,300 Q382,326 379,346 Q374,380 360,412 Q353,426 347,436'],
      ['silhouette', 'M340,268 Q345,300 346,330 Q346,350 341,370 Q335,389 325,402'],
      ['clothing', 'M319,397 Q334,418 349,441'],
      ['detail', 'M332,396 Q343,404 354,413'],
      ['detail', 'M364,328 Q355,344 359,362'],
      ['detail', 'M352,352 Q346,366 339,374'],
    ],
    gesture: [
      // Forearm in its sleeve, the rib cuff, then the open hand
      ['silhouette', 'M158,335 Q126,323 97,328'],
      ['silhouette', 'M96,360 Q126,373 154,384 Q170,390 182,382'],
      ['clothing', 'M97,328 Q91,344 96,360'],
      ['clothing', 'M82,332 Q76,344 79,357'],
      ['clothing', 'M82,332 L97,328'],
      ['clothing', 'M79,357 L96,360'],
      ['detail', 'M86,333 Q82,344 84,356'],
      ['detail', 'M91,331 Q87,344 89,358'],
      ['detail', 'M157,338 Q167,350 164,366'],
      ['detail', 'M135,332 Q143,345 139,359'],
      ['silhouette', 'M76.9,353.8 Q67.8,353.5 62.7,353.1 Q57.7,352.8 51.4,351.2 Q45.1,349.7 40.3,347.9 Q35.6,346.2 31.6,345.6 Q27.7,345 24.3,343.9 Q21,342.9 18.4,341.7 Q15.9,340.4 15.3,339.1 Q14.7,337.9 15.7,337.2 Q16.8,336.5 15,336.3 Q13.2,336.1 11.1,335 Q9,333.8 8.2,332.5 Q7.5,331.3 8.5,330.5 Q9.4,329.8 7.5,329.3 Q5.6,328.8 4.1,327.5 Q2.6,326.1 2.6,325 Q2.5,323.9 3.7,323.4 Q5,322.9 5.5,322.2 Q6.1,321.5 6.2,320.5 Q6.3,319.5 7.5,318.9 Q8.8,318.4 12.2,319 Q15.7,319.6 20.5,320.9 Q25.3,322.3 30.2,323.5 Q35.1,324.6 38.1,325 Q41.1,325.3 43.7,324.9 Q46.3,324.6 43.6,323.2 Q40.8,321.8 38,320.4 Q35.3,319 33.7,317.9 Q32.2,316.9 33.1,316 Q34,315.2 38.4,316.2 Q42.8,317.3 47.9,319.4 Q53.1,321.5 58.6,324.3 Q64.2,327.2 68.8,329.7 Q73.3,332.2 81,334.8'],
      ['features', 'M16.8,336.5 Q25,338.4 32.7,340.5'],
      ['features', 'M9.4,329.8 Q20.1,332.3 31.8,335.2'],
      ['features', 'M5,322.9 Q17.4,325.8 31,329.1'],
      ['detail', 'M23,343.1 Q22.9,340.7 23.9,338.6'],
      ['detail', 'M18.2,336.6 Q18.1,334.1 19.1,332.3'],
      ['detail', 'M15.4,330.7 Q15.3,328 16.4,325.8'],
      ['detail', 'M17.6,325.2 Q17.5,322.7 18.6,320.5'],
      ['detail', 'M45.5,323.6 Q54,331.5 56.3,335.6 Q58.5,339.6 59.2,345.9'],
      ['detail', 'M34.2,343.3 Q43,340.4 46.5,338.1 Q50.1,335.8 53.8,332.5'],
      ['detail', 'M50.1,321.1 Q46.9,321.6 44.5,320.5'],
    ],
  },
  {
    id: 'lower-body',
    parts: [
      // Wide trousers. His weight is on his left leg (viewer's right); the other leg eases in.
      ['silhouette', 'M188,492 Q181,560 185,630 Q190,700 197,760 Q204,820 201,884'],
      ['silhouette', 'M266,504 Q258,580 254,640 Q250,700 250,760 Q250,830 257,884'],
      ['silhouette', 'M276,504 Q284,580 288,640 Q292,710 294,770 Q296,830 298,886'],
      ['silhouette', 'M350,492 Q355,560 353,620 Q350,700 348,770 Q346,830 350,886'],
      ['clothing', 'M201,886 Q229,894 257,887'],
      ['clothing', 'M298,886 Q324,893 350,886'],
      ...shoe(-97, 3),
      ...shoe(0),
      // Ground
      ['detail', 'M168,929 Q270,936 378,929'],
    ],
  },
  {
    id: 'clothing-details',
    parts: [
      // Zip tapes along the open front
      ['detail', 'M248,204 Q241,300 236,486'],
      ['detail', 'M294,204 Q302,300 308,486'],
      // Raglan seams, from the collar to under the arm
      ['clothing', 'M226,184 Q210,222 200,268'],
      ['clothing', 'M316,184 Q331,222 340,268'],
      // Rib band at the hem
      ['detail', 'M187,474 Q213,480 238,478'],
      ['detail', 'M306,478 Q328,480 349,474'],
      // Pocket seam on the right front, and soft folds in the fleece
      ['clothing', 'M202,410 Q209,435 216,458'],
      ['detail', 'M214,300 Q220,340 217,380'],
      ['detail', 'M324,296 Q319,336 322,368'],
      ['detail', 'M262,330 Q269,380 264,440'],
      // Trouser creases, the fold at the eased knee, and a few breaks at the hem
      ['detail', 'M222,520 Q221,700 229,876'],
      ['detail', 'M322,520 Q322,700 324,878'],
      ['detail', 'M262,512 Q271,520 280,512'],
      ['detail', 'M206,690 Q220,700 233,694'],
      ['detail', 'M238,712 Q246,722 249,738'],
      ['detail', 'M300,702 Q312,708 322,703'],
      ['detail', 'M210,858 Q220,866 228,860'],
      ['detail', 'M326,860 Q336,868 344,862'],
    ],
  },
]
