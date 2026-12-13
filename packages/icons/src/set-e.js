/* Set E: play, travel, food and friends. Built with the icon factory (see _make.js). */
import { make, M, H } from './_make.js'
import { circle, ellipse, roundRect, roundedPolygon, starPoints, sparkle, scaleAbs } from './_kit.js'

const n = (v) => +v.toFixed(2)
/** Rotates a point about (cx, cy). */
const rot = ([x, y], deg, cx = 12, cy = 12) => {
  const a = (deg * Math.PI) / 180
  return [n(cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a)), n(cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a))]
}
/** A small plus: how a sparkle reads in the outline style. */
const twinkle = (cx, cy, s) => `M${n(cx)} ${n(cy - s)}V${n(cy + s)}M${n(cx - s)} ${n(cy)}H${n(cx + s)}`
/** Scales points about (cx, cy). */
const scalePts = (pts, s, cx = 12, cy = 12) => pts.map(([x, y]) => [n(cx + (x - cx) * s), n(cy + (y - cy) * s)])

/* ---------- puzzle piece ---------- */
/** A square piece (x0, y0, side s) with round knobs (radius r) on its top and right edges, soft necks. */
const puzzlePath = (x0, y0, s, r, c = 1.6) => {
  const d = 1.9 // knob centre out from the edge
  const h = Math.sqrt(r * r - (d - 0.8) ** 2) // half-width where the knob meets its neck
  const x1 = x0 + s
  const y1 = y0 + s
  const mx = x0 + s / 2
  const my = y0 + s / 2
  const p = (...v) => v.map(n).join(' ')
  return (
    `M${p(x0 + c, y0)}H${n(mx - h - 0.7)}C${p(mx - h, y0, mx - h + 0.2, y0 - 0.3, mx - h, y0 - 0.8)}` +
    `A${p(r, r)} 0 1 1 ${p(mx + h, y0 - 0.8)}C${p(mx + h - 0.2, y0 - 0.3, mx + h, y0, mx + h + 0.7, y0)}` +
    `H${n(x1 - c)}A${p(c, c)} 0 0 1 ${p(x1, y0 + c)}V${n(my - h - 0.7)}C${p(x1, my - h, x1 + 0.3, my - h + 0.2, x1 + 0.8, my - h)}` +
    `A${p(r, r)} 0 1 1 ${p(x1 + 0.8, my + h)}C${p(x1 + 0.3, my + h - 0.2, x1, my + h, x1, my + h + 0.7)}` +
    `V${n(y1 - c)}A${p(c, c)} 0 0 1 ${p(x1 - c, y1)}H${n(x0 + c)}A${p(c, c)} 0 0 1 ${p(x0, y1 - c)}V${n(y0 + c)}A${p(c, c)} 0 0 1 ${p(x0 + c, y0)}Z`
  )
}
const PUZZLE = puzzlePath(3.3, 7.7, 13, 2.5)

export const puzzle = /*#__PURE__*/ make({
  id: 'puzzle',
  name: 'Puzzle',
  category: 'play',
  tags: ['piece', 'plugin', 'extension', 'integration', 'fit'],
  layers: [{ part: 'piece', shape: PUZZLE, glint: 'M5.5 12C5.6 11 6.1 10.3 7 10' }],
  pivots: { piece: [9.8, 14.2] },
  motion: [
    M.fromY('piece', -5, { stiffness: 190, damping: 11, hit: H.land(2, 0.3) }),
    M.spin('piece', -14, { stiffness: 140, damping: 10 }),
  ],
  sound: { material: 'latch', pitch: 820, gain: 0.8 },
})

/* ---------- trophy ---------- */
const TROPHY =
  'M7.8 3.5H16.2C16.7 3.5 17 3.8 17 4.3V9C17 12 14.9 14.3 12.9 14.7V17.3H15.2C15.9 17.3 16.4 17.8 16.4 18.5V19.7' +
  'C16.4 20.2 16.1 20.5 15.6 20.5H8.4C7.9 20.5 7.6 20.2 7.6 19.7V18.5C7.6 17.8 8.1 17.3 8.8 17.3H11.1V14.7C9.1 14.3 7 12 7 9V4.3C7 3.8 7.3 3.5 7.8 3.5Z'

export const trophy = /*#__PURE__*/ make({
  id: 'trophy',
  name: 'Trophy',
  category: 'play',
  tags: ['win', 'award', 'prize', 'champion', 'achievement'],
  root: 'trophy',
  layers: [
    { part: 'spark', shape: sparkle(19.6, 3.8, 1.7) + sparkle(4.4, 4.4, 1.1), line: twinkle(19.6, 3.8, 1.1) + twinkle(4.4, 4.4, 0.6), accent: true, hidden: true },
    { lines: 'M7 5.6H5.6C4.7 5.6 4.1 6.3 4.2 7.2C4.4 9 5.6 10.4 7.3 10.8M17 5.6H18.4C19.3 5.6 19.9 6.3 19.8 7.2C19.6 9 18.4 10.4 16.7 10.8', w: 1.6 },
    { part: 'cup', shape: TROPHY, dots: roundedPolygon(starPoints(12, 8.6, 2.5, 1.1), 0.25), glint: 'M8.6 9.6C8.6 8.4 8.6 6.8 8.8 5.4' },
  ],
  pivots: { trophy: [12, 20.5], spark: [19, 4.5] },
  motion: [
    M.hop('trophy', -3.4, { stiffness: 170, damping: 8, hit: H.land(2, 0.3) }),
    M.stretchY('trophy', 0.12, { stiffness: 260, damping: 9 }),
    M.flash('spark', { delay: 0.12 }),
    M.pop('spark', -0.7, { delay: 0.12, stiffness: 240, hit: H.at({ pitch: 1.5, gain: 0.5 }) }),
  ],
  sound: { material: 'metal', pitch: 1100, gain: 0.7 },
})

/* ---------- medal ---------- */
const RIBBON = roundedPolygon([[6.8, 2.8], [10.2, 2.8], [12, 7], [13.8, 2.8], [17.2, 2.8], [14.3, 10.3], [9.7, 10.3]], 0.6)

export const medal = /*#__PURE__*/ make({
  id: 'medal',
  name: 'Medal',
  category: 'play',
  tags: ['award', 'badge', 'winner', 'rank', 'achievement'],
  root: 'medal',
  layers: [
    { shape: RIBBON, accent: true },
    {
      part: 'disc',
      shape: circle(12, 15.2, 5.3),
      line: circle(12, 15.2, 5),
      dots: roundedPolygon(starPoints(12, 15.4, 2.7, 1.2), 0.25),
      glint: 'M8.4 14.2C8.7 12.9 9.5 11.9 10.6 11.4',
    },
  ],
  pivots: { medal: [12, 3], disc: [12, 15.2] },
  motion: [
    M.swing('medal', 16, { stiffness: 90, damping: 5, hit: H.ends(3, 0.3) }),
    M.stretchX('disc', -0.55, { stiffness: 160, damping: 9 }),
  ],
  sound: { material: 'metal', pitch: 1500, gain: 0.6 },
})

/* ---------- crown ---------- */
const CROWN_PTS = [[3.4, 7.4], [8, 12], [12, 4.8], [16, 12], [20.6, 7.4], [18.8, 18.8], [5.2, 18.8]]
const CROWN = roundedPolygon(CROWN_PTS, 1)

export const crown = /*#__PURE__*/ make({
  id: 'crown',
  name: 'Crown',
  category: 'play',
  tags: ['king', 'queen', 'premium', 'vip', 'royal', 'pro'],
  root: 'crown',
  layers: [
    {
      part: 'band',
      shape: CROWN,
      line: roundedPolygon(scalePts(CROWN_PTS, 0.92, 12, 12.5), 0.9),
      marks: 'M6.2 15.6H17.8',
      dots: circle(12, 12.2, 1.2),
      glint: 'M5.8 12.4L5.4 10.4',
    },
  ],
  pivots: { crown: [12, 18.8] },
  motion: [
    M.fromY('crown', -7, { stiffness: 190, damping: 11, hit: H.land(2, 0.3) }),
    M.swing('crown', 7, { stiffness: 150, damping: 5, delay: 0.14 }),
  ],
  sound: { material: 'tin', pitch: 950, gain: 0.7 },
})

/* ---------- diamond ---------- */
const GEM_PTS = [[7.6, 4.4], [16.4, 4.4], [21, 9.6], [12, 20.6], [3, 9.6]]

export const diamond = /*#__PURE__*/ make({
  id: 'diamond',
  name: 'Diamond',
  category: 'play',
  tags: ['gem', 'premium', 'value', 'jewel', 'luxury'],
  layers: [
    { part: 'spark', shape: sparkle(19.6, 3.4, 1.6) + sparkle(4.2, 4.6, 1.1), line: twinkle(19.6, 3.4, 1) + twinkle(4.2, 4.6, 0.6), accent: true, hidden: true },
    {
      part: 'gem',
      shape: roundedPolygon(GEM_PTS, 0.9),
      line: roundedPolygon(scalePts(GEM_PTS, 0.9), 0.8),
      marks: 'M4 9.6H20M9.6 4.7L8.4 9.6L12 18.6L15.6 9.6L14.4 4.7',
      mw: 1.2,
      glint: 'M5.6 8.4L7.4 6.4',
    },
  ],
  pivots: { gem: [12, 12], spark: [18, 4] },
  motion: [
    M.stretchX('gem', -0.75, { stiffness: 110, damping: 9 }),
    M.pop('gem', 0.12, { stiffness: 260, damping: 9 }),
    M.flash('spark', { delay: 0.14 }),
    M.pop('spark', -0.7, { delay: 0.14, stiffness: 240, hit: H.at({ pitch: 1 }) }),
  ],
  sound: { material: 'chime', pitch: 1450, gain: 0.6 },
})

/* ---------- plane ---------- */
const PLANE_UP = [
  [13.2, 4.2], [13.2, 9.4], [20.6, 13.6], [20.6, 15.4], [13.2, 13.4], [13.2, 18], [15.6, 19.8], [15.6, 21.2], [12, 20.2],
  [8.4, 21.2], [8.4, 19.8], [10.8, 18], [10.8, 13.4], [3.4, 15.4], [3.4, 13.6], [10.8, 9.4], [10.8, 4.2], [12, 2.4],
]
const PLANE_PTS = PLANE_UP.map((p) => rot(p, 45)).map(([x, y]) => [n(x + 1.2), n(y - 1.2)])
const PLANE = roundedPolygon(PLANE_PTS, 0.8)

export const plane = /*#__PURE__*/ make({
  id: 'plane',
  name: 'Plane',
  category: 'travel',
  tags: ['flight', 'travel', 'airport', 'trip', 'send'],
  root: 'plane',
  layers: [{ part: 'body', shape: PLANE, glint: 'M12.4 9.2L15.4 6.2' }],
  pivots: { plane: [12, 12] },
  motion: [
    M.fromX('plane', -5, { stiffness: 110, damping: 11, hit: H.start }),
    M.fromY('plane', 5, { stiffness: 110, damping: 11 }),
    M.swing('plane', -7, { stiffness: 120, damping: 6, delay: 0.06 }),
  ],
  sound: { material: 'air', pitch: 760, gain: 0.8 },
})

/* ---------- car ---------- */
const CAR =
  'M3.7 17C3 17 2.5 16.5 2.5 15.8V13.4C2.5 12.4 3.2 11.6 4.2 11.4L6.6 11L8.4 7.2C8.8 6.4 9.5 6 10.4 6H14.6C15.4 6 16.1 6.4 16.6 7L19.6 11' +
  'C20.8 11.2 21.5 12.1 21.5 13.2V15.8C21.5 16.5 21 17 20.3 17H19.79A3 3 0 0 0 13.81 17H10.19A3 3 0 0 0 4.21 17Z'
const CAR_WINDOWS =
  roundedPolygon([[8.9, 10.4], [10.3, 7.5], [11.5, 7.5], [11.5, 10.4]], 0.5) +
  roundedPolygon([[13, 7.5], [14.5, 7.5], [16.8, 10.4], [13, 10.4]], 0.5)

export const car = /*#__PURE__*/ make({
  id: 'car',
  name: 'Car',
  category: 'travel',
  tags: ['drive', 'vehicle', 'ride', 'transport', 'road'],
  root: 'car',
  layers: [
    { shape: circle(7.2, 17.4, 2.2) + circle(16.8, 17.4, 2.2), dots: circle(7.2, 17.4, 0.8) + circle(16.8, 17.4, 0.8), accent: true },
    { part: 'body', shape: CAR, dots: CAR_WINDOWS, glint: 'M4.4 13.6C4.6 12.9 5.1 12.5 5.8 12.4' },
  ],
  pivots: { car: [12, 19.6], body: [16.8, 17.2] },
  motion: [
    M.fromX('car', -6, { stiffness: 120, damping: 12 }),
    M.swing('body', -5, { stiffness: 220, damping: 7, delay: 0.06 }),
    M.hop('body', -1.4, { stiffness: 260, damping: 8, delay: 0.06, hit: H.land(2, 0.35) }),
  ],
  sound: { material: 'thud', pitch: 420, gain: 0.8 },
})

/* ---------- bike ---------- */
const BIKE_WHEELS = circle(6.3, 15.6, 4) + circle(6.3, 15.6, 2.6) + circle(17.7, 15.6, 4) + circle(17.7, 15.6, 2.6)

export const bike = /*#__PURE__*/ make({
  id: 'bike',
  name: 'Bike',
  category: 'travel',
  tags: ['bicycle', 'cycle', 'ride', 'commute', 'sport'],
  root: 'bike',
  layers: [
    {
      part: 'wheels',
      shape: BIKE_WHEELS,
      rule: 'evenodd',
      line: circle(6.3, 15.6, 3.3) + circle(17.7, 15.6, 3.3),
      glint: 'M3.6 14.2C3.9 13.3 4.5 12.6 5.3 12.2',
    },
    { lines: 'M6.3 15.6L9.6 9.4H15.2M11.6 15.6L9.6 9.4M6.3 15.6H11.6L15.2 9.4L17.7 15.6M15.2 9.4L14.6 7H16.6M9.6 9.4L9.2 7.2M8.2 7.2H10.4', w: 1.6 },
  ],
  pivots: { bike: [6.3, 19.6] },
  motion: [
    M.fromX('bike', -3, { stiffness: 150, damping: 11 }),
    M.swing('bike', -11, { stiffness: 120, damping: 7, hit: H.start }),
  ],
  sound: { material: 'ratchet', pitch: 1100, gain: 0.7 },
})

/* ---------- anchor ---------- */
const ANCHOR =
  'M11 7.4H13V9H15.9A1 1 0 0 1 15.9 11H13V17.92A6 6 0 0 0 17.92 13L19.6 10.8L20.14 13A8.2 8.2 0 0 1 3.86 13L4.4 10.8L6.08 13' +
  'A6 6 0 0 0 11 17.92V11H8.1A1 1 0 0 1 8.1 9H11Z' +
  circle(12, 5, 2.4) +
  circle(12, 5, 1.1)

export const anchor = /*#__PURE__*/ make({
  id: 'anchor',
  name: 'Anchor',
  category: 'travel',
  tags: ['sea', 'boat', 'harbor', 'stable', 'link'],
  root: 'anchor',
  layers: [{ part: 'body', shape: ANCHOR, rule: 'evenodd', glint: 'M5.6 14.8C6 16 6.6 16.8 7.4 17.4' }],
  pivots: { anchor: [12, 5] },
  motion: [
    M.fromY('anchor', -6, { stiffness: 170, damping: 11, hit: H.land(1, 0.4) }),
    M.swing('anchor', 12, { stiffness: 90, damping: 5, delay: 0.1 }),
  ],
  sound: { material: 'drop', pitch: 420, gain: 0.8 },
})

/* ---------- coffee ---------- */
const sh = (d, dx) => scaleAbs(d, 1, 12, 12, dx, 0)
const MUG = sh('M5.8 8.4H16.2C16.6 8.4 17 8.8 17 9.2V15.2C17 17.9 14.9 20 12.2 20H9.8C7.1 20 5 17.9 5 15.2V9.2C5 8.8 5.4 8.4 5.8 8.4Z', -0.8)
const HANDLE = sh('M17 10.4H18.2C19.6 10.4 20.6 11.4 20.6 12.8C20.6 14.2 19.6 15.2 18.2 15.2H16.8', -0.8)
const STEAM = sh('M9.4 6.6C8.6 5.8 8.6 5 9.4 4.2C10.1 3.5 10.1 2.9 9.6 2.4M13.2 6.6C12.4 5.8 12.4 5 13.2 4.2C13.9 3.5 13.9 2.9 13.4 2.4', -0.8)

export const coffee = /*#__PURE__*/ make({
  id: 'coffee',
  name: 'Coffee',
  category: 'food',
  tags: ['cup', 'mug', 'break', 'drink', 'cafe', 'morning'],
  layers: [
    { part: 'steam', lines: STEAM, w: 1.6, hidden: true },
    { part: 'mug', shape: MUG, lines: HANDLE, glint: 'M6.4 14.2C6.3 12.8 6.3 11.4 6.4 10.2' },
  ],
  pivots: { mug: [11.2, 20], steam: [10.4, 6] },
  motion: [
    M.stretchY('mug', -0.1, { stiffness: 300, damping: 9, hit: H.start }),
    M.appear('steam', { delay: 0.08 }),
    M.fromY('steam', 3, { delay: 0.08, stiffness: 40, damping: 9 }),
  ],
  sound: { material: 'bubble', pitch: 460, gain: 0.8 },
})

/* ---------- pizza ---------- */
const PIZZA = 'M3.6 6.9C3.2 6.3 3.4 5.6 4 5.3C9 2.8 15 2.8 20 5.3C20.6 5.6 20.8 6.3 20.4 6.9L13 20.2C12.6 21 11.4 21 11 20.2Z'

export const pizza = /*#__PURE__*/ make({
  id: 'pizza',
  name: 'Pizza',
  category: 'food',
  tags: ['food', 'slice', 'lunch', 'party', 'share'],
  layers: [
    {
      part: 'slice',
      shape: PIZZA,
      marks: 'M5.4 8.2C9.6 6.2 14.4 6.2 18.6 8.2',
      dots: circle(9.6, 11.2, 1.3) + circle(14.4, 11, 1.1) + circle(12, 15.6, 1.1),
      glint: 'M6.4 10.4L7.6 12.4',
    },
  ],
  pivots: { slice: [12, 20.6] },
  motion: [
    M.hop('slice', 2.4, { stiffness: 150, damping: 8, hit: H.start }),
    M.swing('slice', -9, { stiffness: 140, damping: 6 }),
  ],
  sound: { material: 'paper', pitch: 720, gain: 0.8 },
})

/* ---------- apple ---------- */
const APPLE =
  'M12 7.6C10.8 6.6 9.4 6.2 8 6.4C5.2 6.8 3.6 9.4 3.8 12.6C4.1 16.8 6.8 20.8 9.6 20.8C10.6 20.8 11.2 20.3 12 20.3' +
  'C12.8 20.3 13.4 20.8 14.4 20.8C17.2 20.8 19.9 16.8 20.2 12.6C20.4 9.4 18.8 6.8 16 6.4C14.6 6.2 13.2 6.6 12 7.6Z'

export const apple = /*#__PURE__*/ make({
  id: 'apple',
  name: 'Apple',
  category: 'food',
  tags: ['fruit', 'healthy', 'food', 'school', 'snack'],
  root: 'apple',
  layers: [
    { part: 'leaf', shape: 'M13.6 5.4C14 3.4 15.6 2.4 17.8 2.6C17.6 4.6 15.8 5.8 13.6 5.4Z', accent: true },
    { part: 'fruit', shape: APPLE, lines: 'M12 7.4C12 5.9 12.3 4.6 12.9 3.6', w: 1.6, glint: 'M6.2 11.8C6.4 10.4 7.2 9.4 8.4 9' },
  ],
  pivots: { apple: [12, 20.6], leaf: [13.6, 5.4] },
  motion: [
    M.swing('apple', 10, { stiffness: 130, damping: 5, hit: H.ends(2, 0.3) }),
    M.swing('leaf', -30, { stiffness: 170, damping: 5, delay: 0.04 }),
  ],
  sound: { material: 'wood', pitch: 680, gain: 0.8 },
})

/* ---------- cake ---------- */
const CAKE = 'M5.6 11.4H18.4C19.3 11.4 20 12.1 20 13V19.4C20 20.3 19.3 21 18.4 21H5.6C4.7 21 4 20.3 4 19.4V13C4 12.1 4.7 11.4 5.6 11.4Z'

export const cake = /*#__PURE__*/ make({
  id: 'cake',
  name: 'Cake',
  category: 'food',
  tags: ['birthday', 'party', 'celebrate', 'anniversary', 'dessert'],
  root: 'cake',
  layers: [
    { part: 'flame', shape: 'M12 2.6C12.9 3.6 13.5 4.5 13.5 5.3C13.5 6.1 12.8 6.7 12 6.7C11.2 6.7 10.5 6.1 10.5 5.3C10.5 4.5 11.1 3.6 12 2.6Z', accent: true },
    {
      part: 'tiers',
      shape: CAKE,
      marks: 'M4.2 14.6C5.2 16 6.4 16 7.2 14.8C8 16 9.4 16 10.4 14.8C11.2 16 12.6 16 13.6 14.8C14.4 16 15.8 16 16.8 14.8C17.6 16 18.8 16 19.8 14.6',
      lines: 'M12 8V11.2',
      w: 2.2,
      glint: 'M5.6 18.6C5.5 17.8 5.5 17.2 5.6 16.6',
    },
  ],
  pivots: { cake: [12, 21], flame: [12, 6.7] },
  motion: [
    M.stretchY('cake', -0.1, { stiffness: 280, damping: 9, hit: H.start }),
    { part: 'flame', prop: 'scaleY', kick: 0.5, stiffness: 240, damping: 4 },
    M.swing('flame', 14, { stiffness: 200, damping: 4 }),
  ],
  sound: { material: 'pop', pitch: 940, gain: 0.7 },
})

/* ---------- balloon ---------- */
const BALLOON =
  'M12 2.5C15.8 2.5 18.6 5.4 18.6 9.3C18.6 13.3 15.6 16.6 12.8 17L13.5 18.4H10.5L11.2 17C8.4 16.6 5.4 13.3 5.4 9.3C5.4 5.4 8.2 2.5 12 2.5Z'

export const balloon = /*#__PURE__*/ make({
  id: 'balloon',
  name: 'Balloon',
  category: 'play',
  tags: ['party', 'birthday', 'celebrate', 'float', 'fun'],
  root: 'balloon',
  layers: [
    { lines: 'M12 18.4C11.2 19.4 12.8 20.4 12 21.6', w: 1.4 },
    { part: 'body', shape: BALLOON, glint: 'M8 8.6C8.3 7 9.3 5.8 10.6 5.2' },
  ],
  pivots: { balloon: [12, 21.5], body: [12, 17] },
  motion: [
    M.fromY('balloon', 5, { stiffness: 60, damping: 9, hit: H.start }),
    M.swing('balloon', 8, { stiffness: 70, damping: 4, delay: 0.05 }),
    M.stretchY('body', 0.12, { stiffness: 220, damping: 8 }),
  ],
  sound: { material: 'bubble', pitch: 620, gain: 0.8 },
})

/* ---------- smile ---------- */
export const smile = /*#__PURE__*/ make({
  id: 'smile',
  name: 'Smile',
  category: 'people',
  tags: ['happy', 'emoji', 'face', 'feedback', 'mood'],
  layers: [
    {
      part: 'face',
      shape: circle(12, 12, 9.4),
      line: circle(12, 12, 8.6),
      dots: ellipse(9, 10, 1.2, 1.5) + ellipse(15, 10, 1.2, 1.5),
      marks: 'M8.4 14.2C9.2 15.8 10.5 16.6 12 16.6C13.5 16.6 14.8 15.8 15.6 14.2',
      mw: 1.6,
      glint: 'M5.6 10.4C6 8.4 7.2 6.8 8.8 5.9',
    },
  ],
  pivots: { face: [12, 21.4] },
  motion: [
    M.hop('face', -2.6, { stiffness: 220, damping: 9, hit: H.land(2, 0.3) }),
    M.stretchY('face', 0.12, { stiffness: 280, damping: 8 }),
    M.swing('face', 6, { stiffness: 140, damping: 6, delay: 0.05 }),
  ],
  sound: { material: 'pluck', pitch: 720, gain: 0.7 },
})

/* ---------- thumbs up ---------- */
const HAND =
  'M7.6 11L10.6 5.2C11 4.4 11.6 3.9 12.4 3.9C13.6 3.9 14.4 4.9 14.2 6.1L13.6 9.6H18.4C19.8 9.6 20.8 10.9 20.5 12.3L19.2 18.6' +
  'C18.9 19.8 17.9 20.6 16.6 20.6H9C8.2 20.6 7.6 20 7.6 19.2Z'

export const thumbsUp = /*#__PURE__*/ make({
  id: 'thumbsUp',
  name: 'Thumbs up',
  category: 'people',
  tags: ['like', 'approve', 'good', 'yes', 'agree'],
  root: 'thumb',
  layers: [
    { shape: roundRect(2.8, 10.2, 3.4, 10.4, 1.1), accent: true },
    { part: 'hand', shape: HAND, marks: 'M16.4 13.4H19.1M16 16.9H18.5', glint: 'M9.2 12.4C9.2 11.6 9.4 10.8 9.8 10.2' },
  ],
  pivots: { thumb: [5, 20.4] },
  motion: [
    M.swing('thumb', -14, { stiffness: 200, damping: 7, hit: H.start }),
    M.pop('thumb', 0.1, { stiffness: 280, damping: 9 }),
  ],
  sound: { material: 'pop', pitch: 640, gain: 0.8 },
})

/* ---------- paw ---------- */
const PAD =
  'M12 11.2C14.6 11.2 17.6 14.2 17.6 16.8C17.6 18.8 16.2 19.8 14.6 19.8C13.6 19.8 12.9 19.3 12 19.3C11.1 19.3 10.4 19.8 9.4 19.8' +
  'C7.8 19.8 6.4 18.8 6.4 16.8C6.4 14.2 9.4 11.2 12 11.2Z'
const TOES = ellipse(4.7, 11, 1.9, 2.3) + ellipse(8.8, 6.5, 2, 2.4) + ellipse(15.2, 6.5, 2, 2.4) + ellipse(19.3, 11, 1.9, 2.3)

export const paw = /*#__PURE__*/ make({
  id: 'paw',
  name: 'Paw',
  category: 'nature',
  tags: ['pet', 'dog', 'cat', 'animal', 'print'],
  root: 'paw',
  layers: [
    { part: 'toes', shape: TOES },
    { part: 'pad', shape: PAD, glint: 'M8.4 15.6C8.8 14.6 9.6 13.7 10.6 13.2' },
  ],
  pivots: { paw: [12, 19.8], toes: [12, 12] },
  motion: [
    M.stretchY('paw', -0.18, { stiffness: 300, damping: 9, hit: H.start }),
    M.pop('toes', 0.14, { stiffness: 260, damping: 8, delay: 0.05 }),
  ],
  sound: { material: 'thud', pitch: 540, gain: 0.8 },
})

/* ---------- fish ---------- */
const FISH = 'M21 12C19 15.4 16 17.2 12.6 17.2C9.2 17.2 6.8 15 5.6 12C6.8 9 9.2 6.8 12.6 6.8C16 6.8 19 8.6 21 12Z'
const TAIL = 'M5.9 12L3.4 8.3C3 7.7 2.4 7.9 2.4 8.6V15.4C2.4 16.1 3 16.3 3.4 15.7Z'

export const fish = /*#__PURE__*/ make({
  id: 'fish',
  name: 'Fish',
  category: 'nature',
  tags: ['sea', 'pet', 'food', 'aquarium', 'swim'],
  root: 'fish',
  layers: [
    { part: 'tail', shape: TAIL, accent: true },
    { part: 'body', shape: FISH, line: scaleAbs(FISH, 0.94, 13, 12), dots: circle(16.6, 10.8, 1.1), marks: 'M12.6 9.2C13.5 10.8 13.5 13.2 12.6 14.8', glint: 'M8.4 10.6C9.2 9.6 10.2 9 11.2 8.6' },
  ],
  pivots: { fish: [13, 12], tail: [5.9, 12] },
  motion: [
    M.swing('fish', 9, { stiffness: 260, damping: 6, hit: H.ends(3, 0.3) }),
    M.nudge('fish', 2, { stiffness: 120, damping: 8 }),
    M.swing('tail', -26, { stiffness: 320, damping: 5 }),
  ],
  sound: { material: 'drip', pitch: 1000, gain: 0.7 },
})

/* ---------- bug ---------- */
const BUG_BODY = ellipse(12, 14, 5.8, 6.6)
const BUG_HEAD = 'M8.9 8.4C9 6.4 10.3 5 12 5C13.7 5 15 6.4 15.1 8.4C14.2 7.7 13.1 7.4 12 7.4C10.9 7.4 9.8 7.7 8.9 8.4Z'
const BUG_LEGS = 'M6.6 11.4L4.2 10M6.2 14.6H3.6M6.8 17.8L4.6 19.2M17.4 11.4L19.8 10M17.8 14.6H20.4M17.2 17.8L19.4 19.2'

export const bug = /*#__PURE__*/ make({
  id: 'bug',
  name: 'Bug',
  category: 'nature',
  tags: ['debug', 'issue', 'error', 'insect', 'beetle'],
  root: 'bug',
  layers: [
    { part: 'legs', lines: BUG_LEGS, w: 1.5 },
    { shape: BUG_HEAD, lines: 'M10.6 5.4L9.2 3.2M13.4 5.4L14.8 3.2', w: 1.5, accent: true },
    {
      part: 'shell',
      shape: BUG_BODY,
      marks: 'M12 8V20.4',
      dots: circle(9.3, 12.6, 1.1) + circle(14.7, 12.6, 1.1) + circle(9.6, 16.6, 0.9) + circle(14.4, 16.6, 0.9),
      glint: 'M7.6 13C7.8 11.6 8.4 10.4 9.4 9.6',
    },
  ],
  pivots: { bug: [12, 14], legs: [12, 14] },
  motion: [
    M.fromX('bug', -4, { stiffness: 260, damping: 12 }),
    M.swing('bug', 6, { stiffness: 500, damping: 5, hit: H.ends(4, 0.3) }),
    { part: 'legs', prop: 'scaleY', kick: -0.3, stiffness: 600, damping: 4 },
  ],
  sound: { material: 'click', pitch: 1400, gain: 0.6 },
})

/* ---------- ghost ---------- */
const GHOST =
  'M5 11C5 6.6 8.1 3 12 3C15.9 3 19 6.6 19 11V19.6C19 20.6 18 21 17.3 20.4L16.2 19.4C15.6 18.9 14.8 18.9 14.2 19.4L13.2 20.4' +
  'C12.6 21 11.4 21 10.8 20.4L9.8 19.4C9.2 18.9 8.4 18.9 7.8 19.4L6.7 20.4C6 21 5 20.6 5 19.6Z'

export const ghost = /*#__PURE__*/ make({
  id: 'ghost',
  name: 'Ghost',
  category: 'play',
  tags: ['halloween', 'spooky', 'hidden', 'invisible', 'boo'],
  root: 'ghost',
  layers: [
    {
      part: 'body',
      shape: GHOST,
      dots: ellipse(9.6, 10.4, 1.1, 1.5) + ellipse(14.4, 10.4, 1.1, 1.5) + ellipse(12, 14.4, 1, 1.2),
      glint: 'M7.2 10.4C7.3 8.6 8.2 7 9.6 6.1',
    },
  ],
  pivots: { ghost: [12, 12], body: [12, 3] },
  motion: [
    { part: 'ghost', prop: 'opacity', from: -0.75, stiffness: 40, damping: 12, clamp: [0, 1] },
    M.hop('ghost', -2.6, { stiffness: 60, damping: 5, hit: H.start }),
    M.swing('ghost', 7, { stiffness: 70, damping: 5 }),
    M.stretchX('body', -0.08, { stiffness: 160, damping: 5 }),
  ],
  sound: { material: 'air', pitch: 360, gain: 0.8 },
})

/* ---------- robot ---------- */
export const robot = /*#__PURE__*/ make({
  id: 'robot',
  name: 'Robot',
  category: 'tech',
  tags: ['bot', 'ai', 'automation', 'assistant', 'android'],
  root: 'robot',
  layers: [
    { part: 'antenna', shape: circle(12, 4.1, 1.6), lines: 'M12 5.6V8', accent: true },
    { shape: roundRect(2.6, 11.8, 2, 4.2, 0.9) + roundRect(19.4, 11.8, 2, 4.2, 0.9), accent: true },
    {
      part: 'head',
      shape: roundRect(4.6, 8, 14.8, 11.6, 3.2),
      dots: circle(9.2, 13, 1.7) + circle(14.8, 13, 1.7),
      marks: 'M10.2 16.6H13.8',
      glint: 'M6.6 13.4C6.6 12 7.2 10.7 8.2 10.1',
    },
  ],
  pivots: { robot: [12, 19.6], antenna: [12, 8] },
  motion: [
    M.swing('robot', 8, { stiffness: 120, damping: 7 }),
    M.swing('antenna', -26, { stiffness: 260, damping: 4, delay: 0.04, hit: H.ends(3, 0.3) }),
  ],
  sound: { material: 'blip', pitch: 900, gain: 0.7 },
})

/* ---------- wand ---------- */
const WAND_STICK = roundedPolygon([[2.82, 19.62], [13.92, 8.52], [15.48, 10.08], [4.38, 21.18]], 1)
const WAND_STAR = roundedPolygon(starPoints(16.2, 7.9, 5.2, 2.4, 5), 0.7)

export const wand = /*#__PURE__*/ make({
  id: 'wand',
  name: 'Wand',
  category: 'play',
  tags: ['magic', 'auto', 'ai', 'enhance', 'wizard'],
  root: 'wand',
  layers: [
    { part: 'spark', shape: sparkle(6.4, 6.4, 1.9) + sparkle(20.2, 15.6, 1.4) + sparkle(9.8, 3, 1), line: twinkle(6.4, 6.4, 1.2) + twinkle(20.2, 15.6, 0.9) + twinkle(9.8, 3, 0.5), accent: true, hidden: true },
    { shape: WAND_STICK, accent: true },
    { part: 'star', shape: WAND_STAR, glint: 'M13.6 7.6L15 5.4' },
  ],
  pivots: { wand: [3.6, 20.4], star: [16.2, 8.2], spark: [12, 10] },
  motion: [
    M.swing('wand', -14, { stiffness: 140, damping: 6 }),
    M.spin('star', -72, { stiffness: 100, damping: 10 }),
    M.flash('spark', { delay: 0.1 }),
    M.pop('spark', -0.6, { delay: 0.1, stiffness: 220, hit: H.at({ pitch: 1 }) }),
  ],
  sound: { material: 'chime', pitch: 1250, gain: 0.6 },
})

/* ---------- dice ---------- */
const PIPS = [[8, 8], [16, 8], [12, 12], [8, 16], [16, 16]].map(([x, y]) => circle(x, y, 1.5)).join('')

export const dice = /*#__PURE__*/ make({
  id: 'dice',
  name: 'Dice',
  category: 'play',
  tags: ['random', 'game', 'luck', 'roll', 'chance'],
  root: 'die',
  layers: [{ part: 'face', shape: roundRect(3.4, 3.4, 17.2, 17.2, 4.2), dots: PIPS, glint: 'M5.6 10.4C5.6 8 6.6 6.2 8.6 5.7' }],
  pivots: { die: [12, 12] },
  motion: [
    M.spin('die', -180, { stiffness: 70, damping: 9, hit: H.land(3, 0.3) }),
    M.fromY('die', -4, { stiffness: 140, damping: 9 }),
    M.fromX('die', -3, { stiffness: 90, damping: 12 }),
  ],
  sound: { material: 'wood', pitch: 600, gain: 0.8 },
})

export const setE = [
  puzzle, trophy, medal, crown, diamond, plane, car, bike, anchor, coffee, pizza, apple,
  cake, balloon, smile, thumbsUp, paw, fish, bug, ghost, robot, wand, dice,
]
