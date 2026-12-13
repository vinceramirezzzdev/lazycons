/* Set J: food, drink, home and everyday things. Built with the icon factory (see _make.js). */
import { make, M, H } from './_make.js'
import { circle, ellipse, roundRect, roundedPolygon, scaleAbs } from './_kit.js'

const n = (v) => +v.toFixed(2)
/** Rotates a point about (cx, cy). */
const rot = ([x, y], deg, cx = 12, cy = 12) => {
  const a = (deg * Math.PI) / 180
  return [n(cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a)), n(cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a))]
}
/**
 * Rotates (deg) and scales (s) a whole path about (cx, cy), then moves it by (dx, dy).
 * Handles M L H V C S Q T A Z, absolute and relative (relative ones turn and scale as vectors; H/V become L).
 */
const tf = (d, { deg = 0, s = 1, cx = 12, cy = 12, dx = 0, dy = 0 } = {}) => {
  const a = (deg * Math.PI) / 180
  const vec = ([x, y]) => [n(s * (x * Math.cos(a) - y * Math.sin(a))), n(s * (x * Math.sin(a) + y * Math.cos(a)))]
  const absPt = ([x, y]) => {
    const [vx, vy] = vec([x - cx, y - cy])
    return [n(cx + vx + dx), n(cy + vy + dy)]
  }
  let cur = [0, 0]
  let start = [0, 0]
  return d
    .match(/[A-Za-z][^A-Za-z]*/g)
    .map((seg) => {
      let c = seg[0]
      let v = (seg.slice(1).match(/-?\d*\.?\d+(?:e-?\d+)?/g) || []).map(Number)
      if (c === 'H') (c = 'L'), (v = v.flatMap((x) => [x, cur[1]]))
      if (c === 'V') (c = 'L'), (v = v.flatMap((y) => [cur[0], y]))
      if (c === 'h') (c = 'l'), (v = v.flatMap((x) => [x, 0]))
      if (c === 'v') (c = 'l'), (v = v.flatMap((y) => [0, y]))
      const abs = c === c.toUpperCase()
      const pt = (x, y) => (abs ? absPt([x, y]) : vec([x, y]))
      const step = /[Aa]/.test(c) ? 7 : /[Cc]/.test(c) ? 6 : /[SsQq]/.test(c) ? 4 : 2
      const out = []
      for (let i = 0; i < v.length; i += step) {
        const g = v.slice(i, i + step)
        if (/[Aa]/.test(c)) out.push(n(g[0] * s), n(g[1] * s), n(g[2] + deg), g[3], g[4], ...pt(g[5], g[6]))
        else for (let j = 0; j < g.length; j += 2) out.push(...pt(g[j], g[j + 1]))
        const ex = g[g.length - 2]
        const ey = g[g.length - 1]
        cur = abs ? [ex, ey] : [cur[0] + ex, cur[1] + ey]
        if (/[Mm]/.test(c) && i === 0) start = cur
      }
      if (/[Zz]/.test(c)) cur = start
      return c + out.join(' ')
    })
    .join('')
}
const turn = (d, deg, cx = 12, cy = 12) => tf(d, { deg, cx, cy })
/** Scaled copy about (cx, cy) (any path, arcs included). */
const grow = (d, s, cx = 12, cy = 12) => tf(d, { s, cx, cy })
/** Moves a path. */
const shift = (d, dx, dy) => tf(d, { dx, dy })

/* ---------- burger ---------- */
const BUN_TOP = 'M4.2 10.6C4.2 6.4 7.6 3.4 12 3.4C16.4 3.4 19.8 6.4 19.8 10.6C19.8 11.2 19.4 11.6 18.8 11.6H5.2C4.6 11.6 4.2 11.2 4.2 10.6Z'
const BUN_LOW = 'M4.2 17.8H19.8V18.8C19.8 20.1 18.7 21.2 17.4 21.2H6.6C5.3 21.2 4.2 20.1 4.2 18.8Z'
const SESAME = turn(ellipse(8.8, 7.6, 0.9, 0.5), -35, 8.8, 7.6) + ellipse(12, 5.8, 0.9, 0.5) + turn(ellipse(15.2, 7.6, 0.9, 0.5), 35, 15.2, 7.6) + ellipse(12, 9, 0.9, 0.5)

export const burger = /*#__PURE__*/ make({
  id: 'burger',
  name: 'Burger',
  category: 'food',
  tags: ['food', 'hamburger', 'fast food', 'lunch', 'meal'],
  root: 'burger',
  layers: [
    { part: 'low', shape: BUN_LOW },
    { part: 'patty', shape: roundRect(3, 13.3, 18, 3.1, 1.55), accent: true },
    { part: 'top', shape: BUN_TOP, dots: SESAME, glint: 'M6.4 9.2C6.8 7.6 7.8 6.3 9.2 5.5' },
  ],
  pivots: { burger: [12, 21.2], top: [12, 11.6], patty: [12, 16.4] },
  motion: [
    M.fromY('top', -6, { stiffness: 170, damping: 11, hit: H.land(2, 0.3) }),
    M.fromY('patty', -3, { stiffness: 200, damping: 11, delay: 0.02 }),
    { part: 'burger', prop: 'scaleY', kick: -0.16, delay: 0.1, stiffness: 260, damping: 9 },
  ],
  sound: { material: 'thud', pitch: 560, gain: 0.8 },
})

/* ---------- fries ---------- */
/** One fry: ends just under the carton's top edge (so outline and glass never show it inside the box). */
const FRY = (x, top, deg, bottom) => turn(roundRect(x - 1, top, 2, bottom - top, 0.9), deg, x, bottom)
const FRIES = FRY(7.3, 5.6, -12, 10.4) + FRY(10.4, 3.4, -4, 11.2) + FRY(13.6, 4.2, 5, 11.2) + FRY(16.6, 6, 13, 10.4)
const CARTON =
  'M5.2 9.2C9.6 11.6 14.4 11.6 18.8 9.2C19.4 8.9 20 9.4 19.9 10L18.1 20.1C18 20.6 17.5 21 17 21H7C6.5 21 6 20.6 5.9 20.1L4.1 10C4 9.4 4.6 8.9 5.2 9.2Z'

export const fries = /*#__PURE__*/ make({
  id: 'fries',
  name: 'Fries',
  category: 'food',
  tags: ['food', 'chips', 'fast food', 'snack', 'side'],
  layers: [
    { part: 'sticks', shape: FRIES },
    { part: 'box', shape: CARTON, line: scaleAbs(CARTON, 0.92, 12, 15), glint: 'M6.8 13.4L7.4 16.6' },
  ],
  pivots: { box: [12, 21], sticks: [12, 12] },
  motion: [
    M.fromY('sticks', 4.5, { stiffness: 170, damping: 9, hit: H.start }),
    M.stretchY('box', -0.1, { stiffness: 300, damping: 9 }),
  ],
  sound: { material: 'pop', pitch: 820, gain: 0.8 },
})

/* ---------- donut ---------- */
const SPRINKLES = [[205, 6.1, 30], [250, 6, -50], [300, 6.2, 10], [345, 5.9, 70], [30, 6.2, -20], [80, 6, 40], [130, 6.1, -70], [165, 5.8, 20]]
  .map(([ang, r, tilt]) => {
    const a = (ang * Math.PI) / 180
    const cx = 12 + Math.cos(a) * r
    const cy = 12 + Math.sin(a) * r
    const [x1, y1] = rot([cx - 0.7, cy], tilt, cx, cy)
    const [x2, y2] = rot([cx + 0.7, cy], tilt, cx, cy)
    return `M${x1} ${y1}L${x2} ${y2}`
  })
  .join('')

export const donut = /*#__PURE__*/ make({
  id: 'donut',
  name: 'Donut',
  category: 'food',
  tags: ['food', 'doughnut', 'sweet', 'dessert', 'snack'],
  root: 'donut',
  layers: [
    {
      part: 'ring',
      shape: circle(12, 12, 9.2) + circle(12, 12, 2.9),
      rule: 'evenodd',
      line: circle(12, 12, 8.5) + circle(12, 12, 2.9),
      marks: SPRINKLES,
      mw: 1.3,
      glint: 'M5.2 10C5.7 8.1 7 6.5 8.8 5.6',
    },
  ],
  pivots: { donut: [12, 12] },
  motion: [
    M.fromX('donut', -7, { stiffness: 110, damping: 12 }),
    M.spin('donut', -220, { stiffness: 110, damping: 12, hit: H.land(1, 0.4) }),
  ],
  sound: { material: 'pop', pitch: 560, gain: 0.8 },
})

/* ---------- ice cream ---------- */
const SCOOP =
  'M12 3C15.9 3 19 6 19 9.8C19 11.1 18.2 12.2 17 12.2C16.2 12.2 15.7 11.8 15.3 11.4C14.8 12.4 13.8 13.2 12.6 13.2C11.4 13.2 10.4 12.5 9.9 11.5' +
  'C9.4 12 8.7 12.4 7.6 12.4C6 12.4 5 11.3 5 9.8C5 6 8.1 3 12 3Z'
const CONE = roundedPolygon([[6.6, 11.6], [17.4, 11.6], [12, 22]], 1)

export const iceCream = /*#__PURE__*/ make({
  id: 'iceCream',
  name: 'Ice cream',
  category: 'food',
  tags: ['dessert', 'cone', 'sweet', 'summer', 'treat'],
  root: 'ice',
  layers: [
    { part: 'cone', shape: CONE, line: roundedPolygon([[7.4, 12.2], [16.6, 12.2], [12, 21], ], 0.9), marks: 'M8.8 13.2L13.4 17.8M12.2 13.2L14.8 15.8M15.2 13.2L10.6 17.8M11.8 13.2L9.2 15.8', mw: 1.1 },
    { part: 'scoop', shape: SCOOP, glint: 'M7.2 8.6C7.6 7 8.7 5.7 10.2 5.1' },
  ],
  pivots: { ice: [12, 21.6], scoop: [12, 12.4] },
  motion: [
    M.hop('ice', -2, { stiffness: 200, damping: 10 }),
    M.swing('scoop', 10, { stiffness: 130, damping: 4, hit: H.ends(2, 0.3) }),
    M.stretchX('scoop', 0.12, { stiffness: 220, damping: 5 }),
  ],
  sound: { material: 'bubble', pitch: 820, gain: 0.7 },
})

/* ---------- cookie ---------- */
const COOKIE = 'M13.56 3.14A9 9 0 1 0 20.86 10.44A2.8 2.8 0 0 1 16.2 7.8A2.8 2.8 0 0 1 13.56 3.14Z'

export const cookie = /*#__PURE__*/ make({
  id: 'cookie',
  name: 'Cookie',
  category: 'food',
  tags: ['biscuit', 'snack', 'sweet', 'cookies', 'consent'],
  layers: [
    { part: 'crumbs', shape: circle(20.4, 4.6, 0.8) + circle(18.2, 2.4, 0.6) + circle(22, 7.2, 0.55), accent: true, hidden: true },
    {
      part: 'cookie',
      shape: COOKIE,
      line: grow(COOKIE, 0.92),
      dots: circle(8.2, 8.6, 1.2) + circle(12.6, 12.4, 1.1) + circle(7.4, 14.4, 1.1) + circle(11.6, 17.6, 1) + circle(16.4, 15.4, 0.9),
      glint: 'M5.4 11C5.6 9.4 6.4 8 7.6 7',
    },
  ],
  pivots: { cookie: [12, 12], crumbs: [18, 6] },
  motion: [
    M.swing('cookie', -10, { stiffness: 200, damping: 6 }),
    M.pop('cookie', -0.08, { stiffness: 320, damping: 9 }),
    M.flash('crumbs', { delay: 0.02 }),
    M.fromX('crumbs', -2.4, { stiffness: 120, damping: 10, hit: H.start }),
    M.fromY('crumbs', 2.4, { stiffness: 120, damping: 10 }),
  ],
  sound: { material: 'paper', pitch: 1000, gain: 0.8 },
})

/* ---------- carrot ---------- */
const CARROT_UP =
  'M8.4 8.8C8.4 6.8 10 5.6 12 5.6C14 5.6 15.6 6.8 15.6 8.8C15.6 9.6 15.4 10.4 15.2 11.2L12.9 20.4C12.6 21.4 11.4 21.4 11.1 20.4L8.8 11.2C8.6 10.4 8.4 9.6 8.4 8.8Z'
const CARROT_LEAVES_UP =
  'M12 5.8C11.2 4.2 11.3 2.8 12.2 1.6C13.1 2.8 13.1 4.2 12 5.8Z' +
  'M11.6 5.8C10 5.6 8.9 4.7 8.6 3.3C10.1 3.3 11.2 4.2 11.6 5.8Z' +
  'M12.4 5.8C12.8 4.2 13.9 3.3 15.4 3.3C15.1 4.7 14 5.6 12.4 5.8Z'
const tilt = (d) => shift(turn(d, 40, 12, 12.4), -0.6, -0.2)

export const carrot = /*#__PURE__*/ make({
  id: 'carrot',
  name: 'Carrot',
  category: 'food',
  tags: ['vegetable', 'veggie', 'healthy', 'food', 'garden'],
  root: 'carrot',
  layers: [
    { part: 'leaves', shape: tilt(CARROT_LEAVES_UP), accent: true },
    {
      part: 'body',
      shape: tilt(CARROT_UP),
      line: tilt(scaleAbs(CARROT_UP, 0.9, 12, 13)),
      marks: tilt('M9.4 11.2L11.2 11.2M12.8 14L14.3 14M10.4 16.8L11.8 16.8'),
      glint: tilt('M9.8 9.4C9.8 8.4 10.3 7.6 11 7.2'),
    },
  ],
  pivots: { carrot: [12, 20], leaves: [15.2, 7.2] },
  motion: [
    M.hop('carrot', -3, { stiffness: 160, damping: 8, hit: H.start }),
    M.swing('leaves', -22, { stiffness: 200, damping: 4, delay: 0.04 }),
  ],
  sound: { material: 'pop', pitch: 700, gain: 0.8 },
})

/* ---------- cherry ---------- */
export const cherry = /*#__PURE__*/ make({
  id: 'cherry',
  name: 'Cherry',
  category: 'food',
  tags: ['fruit', 'cherries', 'sweet', 'berry', 'pair'],
  root: 'cherry',
  layers: [
    { part: 'leaf', shape: 'M13.6 3.8C15 2.2 17.4 1.8 19.6 2.8C18.2 4.6 15.8 5 13.6 3.8Z', accent: true },
    { lines: 'M7.8 12.3C8.4 8.6 10.4 5.6 13.4 3.6M15.4 11.3C15.2 8.2 14.6 5.8 13.4 3.6', w: 1.5 },
    { part: 'fruit', shape: circle(7.4, 16.2, 4) + circle(15.6, 15.2, 4), glint: 'M4.8 15.4C5 14.2 5.8 13.2 6.8 12.8' },
  ],
  pivots: { cherry: [13.4, 3.6], leaf: [13.6, 3.8] },
  motion: [
    M.swing('cherry', 12, { stiffness: 110, damping: 5, hit: H.ends(2, 0.3) }),
    M.swing('leaf', -20, { stiffness: 220, damping: 5, delay: 0.04 }),
  ],
  sound: { material: 'pop', pitch: 980, gain: 0.7 },
})

/* ---------- grapes ---------- */
const GRAPES = [[7, 8.4], [12, 8.4], [17, 8.4], [9.5, 12.7], [14.5, 12.7], [12, 17]].map(([x, y]) => circle(x, y + 0.6, 2.3)).join('')

export const grapes = /*#__PURE__*/ make({
  id: 'grapes',
  name: 'Grapes',
  category: 'food',
  tags: ['fruit', 'bunch', 'wine', 'vine', 'healthy'],
  root: 'grapes',
  layers: [
    { part: 'leaf', shape: 'M12.6 4.4C13.6 2.8 15.8 2.2 18.2 2.8C17 4.6 14.8 5.4 12.6 4.4Z', accent: true },
    { lines: 'M12 6.6C12 5 12.3 3.8 13 2.6', w: 1.5 },
    { part: 'bunch', shape: GRAPES, glint: 'M5.6 8.6C5.8 7.9 6.2 7.4 6.8 7.2' },
  ],
  pivots: { grapes: [12.6, 3], leaf: [12.6, 4.4], bunch: [12, 7] },
  motion: [
    M.swing('grapes', 10, { stiffness: 100, damping: 5, hit: H.ends(2, 0.3) }),
    M.stretchY('bunch', 0.1, { stiffness: 200, damping: 6 }),
  ],
  sound: { material: 'bubble', pitch: 700, gain: 0.8 },
})

/* ---------- lemon ---------- */
const LEMON_FLAT =
  'M2.8 12C3.6 11.6 4 11 4.4 10.2C5.6 7.4 8.6 5.6 12 5.6C15.4 5.6 18.4 7.4 19.6 10.2C20 11 20.4 11.6 21.2 12C20.4 12.4 20 13 19.6 13.8' +
  'C18.4 16.6 15.4 18.4 12 18.4C8.6 18.4 5.6 16.6 4.4 13.8C4 13 3.6 12.4 2.8 12Z'
const LEMON = turn(LEMON_FLAT, -30)

export const lemon = /*#__PURE__*/ make({
  id: 'lemon',
  name: 'Lemon',
  category: 'food',
  tags: ['fruit', 'citrus', 'sour', 'lime', 'fresh'],
  layers: [
    { part: 'drop', shape: 'M4.4 17.6C4.4 17.6 3 19.2 3 20.2C3 21 3.6 21.6 4.4 21.6C5.2 21.6 5.8 21 5.8 20.2C5.8 19.2 4.4 17.6 4.4 17.6Z', accent: true, hidden: true },
    { part: 'leaf', shape: 'M18.4 6.2C18.2 4.2 19.4 2.6 21.6 2.2C21.8 4.2 20.6 5.8 18.4 6.2Z', accent: true },
    {
      part: 'lemon',
      shape: LEMON,
      line: scaleAbs(LEMON, 0.92),
      glint: turn('M6.6 11C7.2 9.4 8.6 8.2 10.4 7.8', -30),
    },
  ],
  pivots: { lemon: [12, 12], drop: [4.4, 19], leaf: [18.6, 6.2] },
  motion: [
    M.stretchY('lemon', -0.2, { stiffness: 300, damping: 8 }),
    M.swing('leaf', 24, { stiffness: 220, damping: 5 }),
    M.stretchX('lemon', 0.1, { stiffness: 300, damping: 8 }),
    M.flash('drop', { delay: 0.08 }),
    M.fromY('drop', -3.5, { delay: 0.08, stiffness: 140, damping: 12, hit: H.at({ pitch: 1 }) }),
  ],
  sound: { material: 'drip', pitch: 1050, gain: 0.7 },
})

/* ---------- banana ---------- */
const BANANA =
  'M3.4 13.4C3.6 12.6 4.4 12.2 5.4 12.2C10.4 12.4 14.4 10.4 16.2 6.6C16.5 6 17.1 5.7 17.7 5.9L18.9 6.3C19.5 6.5 19.9 7.1 19.8 7.7' +
  'C19.4 15.4 12.8 21 5.8 18.2C4.2 17.5 3.2 15.6 3.4 13.4Z'

export const banana = /*#__PURE__*/ make({
  id: 'banana',
  name: 'Banana',
  category: 'food',
  tags: ['fruit', 'snack', 'potassium', 'tropical', 'healthy'],
  layers: [
    {
      part: 'fruit',
      shape: BANANA,
      line: scaleAbs(BANANA, 0.92, 12, 11),
      marks: 'M6.6 15.4C11.6 15.8 16 13 17.6 8.6',
      glint: 'M7.4 17.4C9 18 10.6 18 12 17.6',
    },
    { part: 'stem', shape: roundedPolygon([[16.4, 6.2], [17.2, 2.8], [19.2, 3.2], [18.8, 6.6]], 0.6), accent: true },
  ],
  root: 'banana',
  pivots: { banana: [18, 4], stem: [17.6, 6.4] },
  motion: [
    M.swing('banana', -14, { stiffness: 110, damping: 5, hit: H.ends(2, 0.3) }),
    M.swing('stem', 16, { stiffness: 240, damping: 6, delay: 0.04 }),
  ],
  sound: { material: 'thud', pitch: 620, gain: 0.8 },
})

/* ---------- avocado ---------- */
const AVO = 'M12 2.8C14.6 2.8 16 5 16.6 7.6C17 9.4 19 11.4 19 14.6C19 18.6 15.8 21.4 12 21.4C8.2 21.4 5 18.6 5 14.6C5 11.4 7 9.4 7.4 7.6C8 5 9.4 2.8 12 2.8Z'

export const avocado = /*#__PURE__*/ make({
  id: 'avocado',
  name: 'Avocado',
  category: 'food',
  tags: ['fruit', 'healthy', 'guacamole', 'vegan', 'green'],
  root: 'avo',
  layers: [
    { part: 'half', shape: AVO + circle(12, 14.8, 4.1), rule: 'evenodd', line: scaleAbs(AVO, 0.93, 12, 12) + circle(12, 14.8, 4.1), glint: 'M7.8 12.4C8 11 8.6 9.6 9.4 8.6' },
    { part: 'pit', shape: circle(12, 14.8, 3.1), accent: true },
  ],
  pivots: { avo: [12, 21.4], pit: [12, 14.8] },
  motion: [
    M.swing('avo', 7, { stiffness: 140, damping: 6 }),
    M.pop('pit', -0.45, { stiffness: 300, damping: 8, hit: H.start }),
  ],
  sound: { material: 'pop', pitch: 600, gain: 0.8 },
})

/* ---------- bread ---------- */
const BREAD =
  'M5.4 21C4.6 21 4 20.4 4 19.6V11.4C2.8 10.6 2.4 9.4 2.6 8.2C3 5.6 6 3.6 12 3.6C18 3.6 21 5.6 21.4 8.2C21.6 9.4 21.2 10.6 20 11.4V19.6C20 20.4 19.4 21 18.6 21Z'

export const bread = /*#__PURE__*/ make({
  id: 'bread',
  name: 'Bread',
  category: 'food',
  tags: ['toast', 'bakery', 'breakfast', 'loaf', 'slice'],
  layers: [
    { part: 'toast', shape: BREAD, line: scaleAbs(BREAD, 0.92, 12, 12.4), marks: scaleAbs(BREAD, 0.7, 12, 12.8), mw: 1.3, glint: 'M5 8.6C5.4 7.6 6.4 6.8 7.8 6.4' },
  ],
  pivots: { toast: [12, 21] },
  motion: [
    M.fromY('toast', 6, { stiffness: 150, damping: 9, hit: H.start }),
    M.stretchY('toast', 0.12, { stiffness: 260, damping: 8 }),
  ],
  sound: { material: 'pop', pitch: 760, gain: 0.8 },
})

/* ---------- cheese ---------- */
const CHEESE_PTS = [[3, 9.8], [8.2, 4.8], [21, 13.2], [21, 18.8], [3, 18.8]]

export const cheese = /*#__PURE__*/ make({
  id: 'cheese',
  name: 'Cheese',
  category: 'food',
  tags: ['dairy', 'wedge', 'food', 'snack', 'swiss'],
  root: 'cheese',
  layers: [
    {
      part: 'wedge',
      shape: roundedPolygon(CHEESE_PTS, 1),
      line: roundedPolygon(CHEESE_PTS.map(([x, y]) => [n(12 + (x - 12) * 0.92), n(12.4 + (y - 12.4) * 0.92)]), 0.9),
      marks: 'M3.6 10.2L20.4 13.6',
      dots: circle(7, 14.8, 1.5) + circle(12.4, 16, 1.1) + circle(8.2, 8.4, 0.8) + circle(15.6, 16.6, 0.75),
      glint: 'M4.8 16.6V13.6',
    },
  ],
  pivots: { cheese: [12, 18.8] },
  motion: [
    M.fromY('cheese', -6, { stiffness: 190, damping: 11, hit: H.land(1, 0.4) }),
    { part: 'cheese', prop: 'scaleY', kick: -0.2, delay: 0.08, stiffness: 280, damping: 8 },
  ],
  sound: { material: 'thud', pitch: 520, gain: 0.8 },
})

/* ---------- sushi ---------- */
const FISH_TOP = 'M3 10.6C3 8 6 6 12 6C18 6 21 8 21 10.6C21 11.8 20.2 12.4 19 12.2C14.4 11.4 9.6 11.4 5 12.2C3.8 12.4 3 11.8 3 10.6Z'

export const sushi = /*#__PURE__*/ make({
  id: 'sushi',
  name: 'Sushi',
  category: 'food',
  tags: ['japanese', 'nigiri', 'fish', 'rice', 'food'],
  root: 'sushi',
  layers: [
    { part: 'rice', shape: roundRect(4, 13.2, 16, 7.4, 3.7), line: roundRect(4.5, 13.6, 15, 6.6, 3.3), glint: 'M6 17.8C5.9 17 6 16.2 6.4 15.6' },
    { part: 'fish', shape: FISH_TOP, marks: 'M8.2 7.4L7.2 10.4M12.4 6.6L11.6 10M16.4 7.2L15.8 10.2', mw: 1.2, glint: 'M4.8 9.8C5.2 9 6 8.4 7 8' },
  ],
  pivots: { sushi: [12, 20.6], fish: [12, 12] },
  motion: [
    M.fromY('fish', -5, { stiffness: 200, damping: 11, hit: H.land(1, 0.4) }),
    { part: 'sushi', prop: 'scaleY', kick: -0.18, delay: 0.07, stiffness: 280, damping: 8 },
  ],
  sound: { material: 'thud', pitch: 680, gain: 0.7 },
})

/* ---------- noodles ---------- */
const BOWL = 'M3.6 10.4H20.4C21 10.4 21.4 10.9 21.3 11.5C20.6 16.2 16.8 19.4 12 19.4C7.2 19.4 3.4 16.2 2.7 11.5C2.6 10.9 3 10.4 3.6 10.4Z'

export const noodles = /*#__PURE__*/ make({
  id: 'noodles',
  name: 'Noodles',
  category: 'food',
  tags: ['ramen', 'bowl', 'soup', 'chopsticks', 'asian'],
  layers: [
    { part: 'steam', lines: 'M5.8 8.4C5.2 7.6 5.2 7 5.8 6.2C6.4 5.4 6.4 4.8 5.8 4', w: 1.5, hidden: true },
    { part: 'sticks', lines: 'M20.6 2.6L10.8 5.4M21.2 5.2L12.6 6.6M10.8 5.8C9.6 7.2 11.4 8.2 10.2 9.8M12.6 7C11.8 8.2 13.4 8.8 12.8 9.8', w: 1.5 },
    { part: 'bowl', shape: BOWL, glint: 'M5 12.6C5.5 14.2 6.4 15.5 7.6 16.5' },
    { shape: roundRect(8.6, 19.8, 6.8, 1.7, 0.85), accent: true },
  ],
  pivots: { bowl: [12, 19.4], sticks: [16, 5], steam: [5.8, 8] },
  motion: [
    M.hop('sticks', -2.4, { stiffness: 110, damping: 6, hit: H.start }),
    M.stretchY('bowl', -0.08, { stiffness: 280, damping: 9 }),
    M.appear('steam', { delay: 0.08 }),
    M.fromY('steam', 3, { delay: 0.08, stiffness: 40, damping: 9 }),
  ],
  sound: { material: 'bubble', pitch: 520, gain: 0.8 },
})

/* ---------- taco ---------- */
/** The folded shell: a half disc, fold at the bottom, open along the arc. */
const SHELL = 'M3.4 18.6C3.4 13.4 7.2 9.4 12 9.4C16.8 9.4 20.6 13.4 20.6 18.6C20.6 19.2 20.2 19.6 19.6 19.6H4.4C3.8 19.6 3.4 19.2 3.4 18.6Z'
/** The filling: a frilly band of lettuce spilling over the shell's arc, a hair apart from it. */
const FILLING = (() => {
  const cx = 12
  const cy = 18.6
  const k = 7
  const outer = []
  for (let i = 0; i <= k; i++) {
    const a = Math.PI + (i / k) * Math.PI
    outer.push([n(cx + Math.cos(a) * 9.9), n(cy + Math.sin(a) * 9.9)])
  }
  const bump = n((Math.PI * 9.9) / k / 2 + 0.1)
  let d = `M${n(cx - 9.4)} ${n(cy + 0.4)}L${outer[0][0]} ${outer[0][1]}`
  for (let i = 1; i <= k; i++) d += `A${bump} ${bump} 0 0 1 ${outer[i][0]} ${outer[i][1]}`
  d += `L${n(cx + 9.4)} ${n(cy + 0.4)}H${n(cx + 9.3)}A9.3 9.3 0 0 0 ${n(cx - 9.3)} ${n(cy)}Z`
  return d
})()

export const taco = /*#__PURE__*/ make({
  id: 'taco',
  name: 'Taco',
  category: 'food',
  tags: ['mexican', 'food', 'tuesday', 'snack', 'street food'],
  root: 'taco',
  layers: [
    { part: 'filling', shape: FILLING, accent: true },
    {
      part: 'shell',
      shape: SHELL,
      line: scaleAbs(SHELL, 0.9, 12, 15.6),
      dots: circle(8.6, 15.4, 0.8) + circle(12.4, 13, 0.8) + circle(15.4, 16, 0.8) + circle(11.2, 17.4, 0.7),
      glint: 'M5.6 16C6 14.4 6.8 13.2 7.8 12.2',
    },
  ],
  pivots: { taco: [12, 19.6], filling: [12, 18.6] },
  motion: [
    M.hop('taco', -3, { stiffness: 180, damping: 9, hit: H.land(1, 0.4) }),
    M.swing('taco', -8, { stiffness: 160, damping: 6 }),
    M.pop('filling', 0.08, { stiffness: 260, damping: 6, delay: 0.1 }),
  ],
  sound: { material: 'pop', pitch: 680, gain: 0.8 },
})

/* ---------- popcorn ---------- */
const PUFF_PTS = [[4.4, 9.2], [6.4, 5.2], [10.4, 3.2], [14.4, 3.4], [17.8, 5.2], [19.6, 9.2]]
const PUFFS =
  `M${PUFF_PTS[0].join(' ')}` +
  PUFF_PTS.slice(1)
    .map(([x, y], i) => {
      const [px, py] = PUFF_PTS[i]
      const r = n(Math.hypot(x - px, y - py) / 2 + 0.05)
      return `A${r} ${r} 0 0 1 ${x} ${y}`
    })
    .join('') +
  'Z'
const BUCKET = 'M4.6 10.2H19.4L17.8 20.2C17.7 20.7 17.2 21.1 16.7 21.1H7.3C6.8 21.1 6.3 20.7 6.2 20.2Z'

export const popcorn = /*#__PURE__*/ make({
  id: 'popcorn',
  name: 'Popcorn',
  category: 'food',
  tags: ['movie', 'cinema', 'snack', 'film', 'theater'],
  layers: [
    { part: 'kernel', shape: circle(20.2, 3.2, 1.4), accent: true, hidden: true },
    { part: 'puffs', shape: PUFFS, line: grow(PUFFS, 0.92, 12, 8), glint: 'M7.2 7.4C7.4 6.6 7.8 6.1 8.4 5.8' },
    { part: 'bucket', shape: BUCKET, marks: 'M9.6 12L10 19.4M14.4 12L14 19.4', mw: 1.5 },
  ],
  pivots: { puffs: [12, 9.2], bucket: [12, 21], kernel: [18, 7] },
  motion: [
    M.pop('puffs', -0.18, { stiffness: 300, damping: 9 }),
    M.fromY('puffs', 2, { stiffness: 260, damping: 10 }),
    M.flash('kernel', { delay: 0.05 }),
    M.fromY('kernel', 5, { delay: 0.05, stiffness: 170, damping: 9, hit: H.start }),
    M.fromX('kernel', -4, { delay: 0.05, stiffness: 170, damping: 11 }),
    M.stretchY('bucket', -0.08, { stiffness: 300, damping: 9 }),
  ],
  sound: { material: 'pop', pitch: 1150, gain: 0.8 },
})

/* ---------- candy ---------- */
const CANDY_TILT = -15
const CANDY_FLAT =
  circle(12, 12, 5.2) +
  roundedPolygon([[7, 12], [3, 7.9], [3, 16.1]], 1.1) +
  roundedPolygon([[17, 12], [21, 7.9], [21, 16.1]], 1.1)
const CANDY = turn(CANDY_FLAT, CANDY_TILT)

export const candy = /*#__PURE__*/ make({
  id: 'candy',
  name: 'Candy',
  category: 'food',
  tags: ['sweet', 'sugar', 'treat', 'halloween', 'bonbon'],
  root: 'candy',
  layers: [
    {
      part: 'wrap',
      shape: CANDY,
      marks: turn('M10.6 7.2C9.2 10.2 9.4 13.8 11.2 16.8M13.6 7.4C15 10.2 15 13.6 13.6 16.6', CANDY_TILT),
      mw: 1.4,
      glint: turn('M8.4 11.2C8.6 10.2 9.1 9.3 9.8 8.7', CANDY_TILT),
    },
  ],
  pivots: { candy: [12, 12] },
  motion: [
    M.spin('candy', -70, { stiffness: 130, damping: 7, hit: H.ends(2, 0.3) }),
    M.stretchX('candy', -0.2, { stiffness: 300, damping: 6 }),
  ],
  sound: { material: 'paper', pitch: 1300, gain: 0.7 },
})

/* ---------- lollipop ---------- */
const SPIRAL = (() => {
  const pts = []
  for (let i = 0; i <= 56; i++) {
    const t = (i / 56) * Math.PI * 4.2
    const r = 0.5 + (t / (Math.PI * 4.2)) * 3.9
    pts.push([n(12.8 + Math.cos(t - 0.6) * r), n(9.4 + Math.sin(t - 0.6) * r)])
  }
  return 'M' + pts.map(([x, y]) => `${x} ${y}`).join('L')
})()

export const lollipop = /*#__PURE__*/ make({
  id: 'lollipop',
  name: 'Lollipop',
  category: 'food',
  tags: ['candy', 'sweet', 'sucker', 'treat', 'kids'],
  root: 'pop',
  layers: [
    { lines: 'M8.6 14.4L4 21', w: 2 },
    { part: 'candy', shape: circle(12.8, 9.4, 6.6), line: circle(12.8, 9.4, 6.4), marks: SPIRAL, mw: 1.3, glint: 'M7.8 8.6C8.1 7.1 9 5.8 10.2 5' },
  ],
  pivots: { pop: [4, 21], candy: [12.8, 9.4] },
  motion: [
    M.spin('candy', -150, { stiffness: 70, damping: 10 }),
    M.swing('pop', 9, { stiffness: 120, damping: 6, hit: H.start }),
  ],
  sound: { material: 'pop', pitch: 1250, gain: 0.7 },
})

/* ---------- wine ---------- */
const WINE_BOWL =
  'M7 3H17C17.4 3 17.7 3.3 17.7 3.7C17.9 6 18 7.8 17.4 9.6C16.6 12.2 14.4 13.8 12 13.8C9.6 13.8 7.4 12.2 6.6 9.6C6 7.8 6.1 6 6.3 3.7C6.3 3.3 6.6 3 7 3Z'

export const wine = /*#__PURE__*/ make({
  id: 'wine',
  name: 'Wine',
  category: 'drink',
  tags: ['glass', 'drink', 'cheers', 'bar', 'dinner'],
  root: 'glass',
  layers: [
    { lines: 'M12 13.8V20.4M8.6 20.6H15.4', w: 1.8 },
    { part: 'drop', shape: 'M18.4 9.6C18.4 9.6 17.2 11 17.2 11.8C17.2 12.5 17.7 13 18.4 13C19.1 13 19.6 12.5 19.6 11.8C19.6 11 18.4 9.6 18.4 9.6Z', accent: true, hidden: true },
    { part: 'bowl', shape: WINE_BOWL, line: scaleAbs(WINE_BOWL, 0.92, 12, 8.4), marks: 'M6.8 7.6C9 8.4 15 6.8 17.2 7.6', mw: 1.4, glint: 'M8 6.4C8 5.6 8.1 5 8.2 4.6' },
  ],
  pivots: { glass: [12, 20.6], bowl: [12, 13.8], drop: [18.4, 11] },
  motion: [
    M.swing('glass', 12, { stiffness: 110, damping: 6, hit: H.ends(2, 0.3) }),
    M.flash('drop', { delay: 0.06 }),
    M.fromY('drop', -3, { delay: 0.06, stiffness: 120, damping: 12 }),
  ],
  sound: { material: 'chime', pitch: 1400, gain: 0.6 },
})

/* ---------- beer ---------- */
const FOAM =
  'M5 8.6C3.8 8.6 3.2 7.6 3.4 6.6C3.6 5.4 4.6 4.8 5.6 4.9C6.1 3.6 7.4 2.8 8.8 3C9.6 2.2 11 1.9 12.2 2.4C13.2 2.6 13.9 3.2 14.3 4' +
  'C15.9 3.9 17.2 5 17.2 6.6C17.2 7.7 16.4 8.6 15.4 8.6Z'

export const beer = /*#__PURE__*/ make({
  id: 'beer',
  name: 'Beer',
  category: 'drink',
  tags: ['mug', 'pint', 'cheers', 'bar', 'pub'],
  root: 'mug',
  layers: [
    { lines: 'M16 11.2H17.4C18.8 11.2 19.8 12.2 19.8 13.6V15.4C19.8 16.8 18.8 17.8 17.4 17.8H16', w: 1.8 },
    { part: 'glass', shape: roundRect(4.4, 9.6, 11.6, 11.6, 2.2), marks: 'M8.2 12.6V18M12.2 12.6V18', mw: 1.4, glint: 'M6.2 18.4V12.4' },
    { part: 'foam', shape: FOAM, glint: 'M5 6.8C5.2 6.2 5.6 5.8 6.2 5.6' },
  ],
  pivots: { mug: [10.2, 21.2], foam: [10.2, 8.6] },
  motion: [
    M.swing('mug', 12, { stiffness: 140, damping: 6, hit: H.ends(2, 0.3) }),
    M.stretchY('foam', 0.3, { stiffness: 220, damping: 6 }),
    M.stretchX('foam', 0.1, { stiffness: 220, damping: 7 }),
  ],
  sound: { material: 'bubble', pitch: 620, gain: 0.8 },
})

/* ---------- cocktail ---------- */
const MARTINI = roundedPolygon([[3.4, 4.4], [20.6, 4.4], [12, 13.4]], 1)

export const cocktail = /*#__PURE__*/ make({
  id: 'cocktail',
  name: 'Cocktail',
  category: 'drink',
  tags: ['martini', 'drink', 'bar', 'party', 'olive'],
  root: 'glass',
  layers: [
    { lines: 'M12 13.2V20.2M8.6 20.6H15.4', w: 1.8 },
    { part: 'pick', lines: 'M12 8.4L17.4 2.4', w: 1.4 },
    { part: 'bowl', shape: MARTINI, line: roundedPolygon([[4.6, 5], [19.4, 5], [12, 12.6]], 0.9), dots: circle(11.6, 8, 1.8), glint: 'M6.6 6L8 7.4' },
  ],
  pivots: { glass: [12, 20.6], pick: [12, 8.4] },
  motion: [
    M.swing('glass', -10, { stiffness: 130, damping: 6 }),
    M.swing('pick', 18, { stiffness: 200, damping: 5, delay: 0.03, hit: H.ends(2, 0.3) }),
  ],
  sound: { material: 'chime', pitch: 1700, gain: 0.55 },
})

/* ---------- tea (teapot) ---------- */
const POT = 'M12 8.6C16 8.6 19 11 19 14.6C19 18 16.6 20.6 13.4 20.6H10.6C7.4 20.6 5 18 5 14.6C5 11 8 8.6 12 8.6Z'
const SPOUT = 'M5.4 12.6L3.2 9.8C2.8 9.3 2.1 9.6 2.2 10.2L2.9 13.6C3.2 15 4.1 16 5.3 16.4Z'

export const tea = /*#__PURE__*/ make({
  id: 'tea',
  name: 'Tea',
  category: 'drink',
  tags: ['teapot', 'kettle', 'drink', 'break', 'hot'],
  root: 'pot',
  layers: [
    { part: 'drop', shape: 'M2.6 14.4C2.6 14.4 1.6 15.6 1.6 16.3C1.6 16.9 2 17.3 2.6 17.3C3.2 17.3 3.6 16.9 3.6 16.3C3.6 15.6 2.6 14.4 2.6 14.4Z', accent: true, hidden: true },
    { lines: 'M18.6 11.6C20.6 11.4 21.6 12.6 21.4 14.4C21.2 16 19.8 17 18.2 17.2', w: 1.8 },
    { part: 'lid', shape: 'M8.4 8C8.4 6.2 10 5 12 5C14 5 15.6 6.2 15.6 8Z' + circle(12, 3.8, 1.1), accent: true },
    { part: 'body', shape: POT + SPOUT, glint: 'M7.2 13.4C7.5 12.2 8.3 11.2 9.4 10.6' },
  ],
  pivots: { pot: [12, 20.6], lid: [12, 8], drop: [2.6, 15.8] },
  motion: [
    M.swing('pot', -14, { stiffness: 90, damping: 7 }),
    M.hop('lid', -1.4, { stiffness: 500, damping: 5, hit: H.ends(3, 0.3) }),
    M.flash('drop', { delay: 0.12 }),
    M.fromY('drop', -3, { delay: 0.12, stiffness: 120, damping: 12 }),
  ],
  sound: { material: 'tin', pitch: 1150, gain: 0.6 },
})

/* ---------- bottle ---------- */
const BOTTLE =
  'M10 6.6H14V7.8C14 8.6 14.4 9.2 15 9.8C16.2 10.8 17 12.2 17 13.8V19.4C17 20.3 16.3 21 15.4 21H8.6C7.7 21 7 20.3 7 19.4V13.8C7 12.2 7.8 10.8 9 9.8C9.6 9.2 10 8.6 10 7.8Z'

export const bottle = /*#__PURE__*/ make({
  id: 'bottle',
  name: 'Bottle',
  category: 'drink',
  tags: ['water', 'soda', 'drink', 'beverage', 'hydrate'],
  root: 'bottle',
  layers: [
    { part: 'cap', shape: roundRect(9.4, 2.8, 5.2, 3, 0.9), accent: true },
    { part: 'body', shape: BOTTLE, marks: 'M7.6 14.2H16.4M7.6 17.8H16.4', mw: 1.3, glint: 'M8.8 12.8C9 12.2 9.4 11.6 9.9 11.2' },
  ],
  pivots: { bottle: [12, 21], cap: [12, 5.8] },
  motion: [
    M.swing('bottle', 8, { stiffness: 220, damping: 5 }),
    M.hop('cap', -3, { stiffness: 240, damping: 9, hit: H.start }),
    M.swing('cap', -24, { stiffness: 200, damping: 8 }),
  ],
  sound: { material: 'pop', pitch: 1000, gain: 0.8 },
})

/* ---------- chef hat ---------- */
const CHEF_TOP =
  'M7 15.6C4.6 15 3 12.9 3.2 10.4C3.4 7.9 5.4 6.2 7.6 6.4C8.4 4.2 10.1 3 12 3C13.9 3 15.6 4.2 16.4 6.4C18.6 6.2 20.6 7.9 20.8 10.4' +
  'C21 12.9 19.4 15 17 15.6V16.2H7Z'

export const chefHat = /*#__PURE__*/ make({
  id: 'chefHat',
  name: 'Chef hat',
  category: 'food',
  tags: ['cook', 'kitchen', 'chef', 'recipe', 'restaurant'],
  root: 'hat',
  layers: [
    { part: 'band', shape: roundRect(7, 17.2, 10, 3.8, 1.2) },
    { part: 'puff', shape: CHEF_TOP, line: scaleAbs(CHEF_TOP, 0.93, 12, 10), marks: 'M9.4 12.4V16.6M12 11.6V16.6M14.6 12.4V16.6', mw: 1.3, glint: 'M5.4 10.4C5.5 9.4 6 8.6 6.8 8.2' },
  ],
  pivots: { hat: [12, 21], puff: [12, 16] },
  motion: [
    M.hop('hat', -3, { stiffness: 170, damping: 8, hit: H.land(1, 0.4) }),
    M.swing('hat', -7, { stiffness: 150, damping: 6 }),
    M.stretchY('puff', 0.12, { stiffness: 220, damping: 6, delay: 0.04 }),
  ],
  sound: { material: 'thud', pitch: 640, gain: 0.7 },
})

/* ---------- utensils ---------- */
const FORK =
  'M4.6 3.4C4.6 3 4.9 2.7 5.3 2.7C5.7 2.7 6 3 6 3.4V7.4H6.8V3.4C6.8 3 7.1 2.7 7.5 2.7C7.9 2.7 8.2 3 8.2 3.4V7.4H9V3.4C9 3 9.3 2.7 9.7 2.7' +
  'C10.1 2.7 10.4 3 10.4 3.4V8.6C10.4 10.2 9.6 11.2 8.7 11.6V20.2C8.7 20.9 8.1 21.4 7.5 21.4C6.9 21.4 6.3 20.9 6.3 20.2V11.6C5.4 11.2 4.6 10.2 4.6 8.6Z'
const KNIFE = 'M15.4 2.8C17.8 4.4 18.8 7.6 18.6 11.6C18.6 12.2 18.2 12.6 17.6 12.6H17.2V20C17.2 20.8 16.6 21.4 15.8 21.4C15 21.4 14.4 20.8 14.4 20V3.6C14.4 2.9 14.9 2.5 15.4 2.8Z'

export const utensils = /*#__PURE__*/ make({
  id: 'utensils',
  name: 'Utensils',
  category: 'food',
  tags: ['fork', 'knife', 'restaurant', 'dinner', 'eat'],
  layers: [
    { part: 'fork', shape: FORK, glint: 'M5.6 9.8L5.4 9' },
    { part: 'knife', shape: KNIFE, glint: 'M15.6 9.6V5.6' },
  ],
  pivots: { fork: [7.5, 21], knife: [15.8, 21] },
  motion: [
    M.swing('fork', 9, { stiffness: 220, damping: 6, hit: H.ends(2, 0.3) }),
    M.swing('knife', -9, { stiffness: 220, damping: 6 }),
  ],
  sound: { material: 'metal', pitch: 1300, gain: 0.6 },
})

/* ---------- cooking pot ---------- */
const POT_BODY = 'M4.6 11H19.4V17.2C19.4 19.3 17.7 21 15.6 21H8.4C6.3 21 4.6 19.3 4.6 17.2Z'
const POT_LID = 'M4.5 10C3.9 10 3.6 9.5 3.8 9C4.8 6.9 8 5.6 12 5.6C16 5.6 19.2 6.9 20.2 9C20.4 9.5 20.1 10 19.5 10Z'

export const cookingPot = /*#__PURE__*/ make({
  id: 'cookingPot',
  name: 'Cooking pot',
  category: 'food',
  tags: ['cook', 'kitchen', 'soup', 'stew', 'boil'],
  layers: [
    { part: 'steam', lines: 'M7.4 4.4C6.8 3.8 6.8 3.2 7.4 2.6M16.6 4.4C16 3.8 16 3.2 16.6 2.6', w: 1.4, hidden: true },
    { part: 'pot', shape: POT_BODY, lines: 'M4.6 13.2H2.6M19.4 13.2H21.4', w: 2, glint: 'M6.6 17.2V14.2' },
    { part: 'lid', shape: POT_LID + roundRect(10.6, 3.4, 2.8, 2, 0.8) },
  ],
  pivots: { pot: [12, 21], lid: [12, 10], steam: [12, 4] },
  motion: [
    M.hop('lid', -1.6, { stiffness: 520, damping: 4, hit: H.ends(4, 0.3) }),
    M.swing('lid', 5, { stiffness: 460, damping: 4 }),
    M.appear('steam', { delay: 0.06 }),
    M.fromY('steam', 2, { delay: 0.06, stiffness: 40, damping: 9 }),
  ],
  sound: { material: 'tin', pitch: 900, gain: 0.7 },
})

/* ---------- fridge ---------- */
const FREEZER = 'M7.6 2.6H16.4C17.8 2.6 19 3.8 19 5.2V8.6H5V5.2C5 3.8 6.2 2.6 7.6 2.6Z'
const FRIDGE_DOOR = 'M5 9.6H19V18.8C19 20.2 17.8 21.4 16.4 21.4H7.6C6.2 21.4 5 20.2 5 18.8Z'

export const fridge = /*#__PURE__*/ make({
  id: 'fridge',
  name: 'Fridge',
  category: 'home',
  tags: ['refrigerator', 'kitchen', 'cold', 'freezer', 'appliance'],
  root: 'fridge',
  layers: [
    { part: 'top', shape: FREEZER, marks: 'M7.8 4.8V6.4', mw: 1.6, glint: 'M10.4 4.2H13' },
    { part: 'door', shape: FRIDGE_DOOR, marks: 'M7.8 11.8V15.4', mw: 1.6, glint: 'M6.8 18.8V17.8' },
  ],
  pivots: { fridge: [12, 21.4], door: [19, 15.5] },
  motion: [
    { part: 'door', prop: 'scaleX', kick: -0.5, stiffness: 110, damping: 9, hit: H.land(1, 0.4) },
    M.swing('fridge', 2, { stiffness: 200, damping: 6, delay: 0.3 }),
  ],
  sound: { material: 'thud', pitch: 420, gain: 0.8 },
})

/* ---------- sofa ---------- */
const SOFA =
  'M7.4 6.4H16.6C18 6.4 19.1 7.5 19.1 8.9V10.9C19.3 10.8 19.5 10.8 19.7 10.8C20.9 10.8 21.8 11.7 21.8 12.9V16.8C21.8 17.8 21 18.6 20 18.6H4' +
  'C3 18.6 2.2 17.8 2.2 16.8V12.9C2.2 11.7 3.1 10.8 4.3 10.8C4.5 10.8 4.7 10.8 4.9 10.9V8.9C4.9 7.5 6 6.4 7.4 6.4Z'

export const sofa = /*#__PURE__*/ make({
  id: 'sofa',
  name: 'Sofa',
  category: 'home',
  tags: ['couch', 'living room', 'relax', 'furniture', 'lounge'],
  root: 'sofa',
  layers: [
    { lines: 'M4.6 18.6V20.4M19.4 18.6V20.4', w: 1.8 },
    { part: 'body', shape: SOFA, line: scaleAbs(SOFA, 0.92, 12, 12), marks: 'M6.6 16.4V13M17.4 16.4V13M8.4 13.4H15.6', mw: 1.4, glint: 'M6.8 10.4C6.8 9.4 7.2 8.7 8 8.4' },
  ],
  pivots: { sofa: [12, 20.4], body: [12, 18.6] },
  motion: [
    { part: 'body', prop: 'scaleY', kick: -0.2, stiffness: 240, damping: 7, hit: H.start },
    M.stretchX('body', 0.04, { stiffness: 240, damping: 7 }),
  ],
  sound: { material: 'thud', pitch: 360, gain: 0.8 },
})

/* ---------- bed ---------- */
const BED =
  'M3.85 6.6C4.54 6.6 5.1 7.16 5.1 7.85V12.2H19.8C20.8 12.2 21.6 13 21.6 14V19.7C21.6 20.2 21.2 20.6 20.7 20.6C20.2 20.6 19.8 20.2 19.8 19.7V18.4H5.1V19.7' +
  'C5.1 20.2 4.7 20.6 4.2 20.6H3.5C3 20.6 2.6 20.2 2.6 19.7V7.85C2.6 7.16 3.16 6.6 3.85 6.6Z'

export const bed = /*#__PURE__*/ make({
  id: 'bed',
  name: 'Bed',
  category: 'home',
  tags: ['sleep', 'hotel', 'rest', 'bedroom', 'nap'],
  layers: [
    { part: 'zz', lines: 'M14.4 3H17L14.4 6.2H17M18.6 6.4H20.4L18.6 8.6H20.4', w: 1.4, hidden: true },
    { part: 'pillow', shape: roundRect(6.4, 9.2, 4.8, 2.4, 1.2) },
    { part: 'bed', shape: BED, line: scaleAbs(BED, 0.93, 12, 13.6), marks: 'M12 12.8V17.6', mw: 1.4, glint: 'M6.6 16.6H9' },
  ],
  pivots: { bed: [12, 18.4], pillow: [8.8, 11.6], zz: [16, 6] },
  motion: [
    M.stretchY('pillow', -0.3, { stiffness: 200, damping: 6, hit: H.start }),
    M.appear('zz', { delay: 0.1, stiffness: 22 }),
    M.fromY('zz', 4, { delay: 0.1, stiffness: 30, damping: 9 }),
    M.fromX('zz', -2, { delay: 0.1, stiffness: 30, damping: 9 }),
  ],
  sound: { material: 'air', pitch: 340, gain: 0.7 },
})

/* ---------- bath ---------- */
const TUB = 'M3.2 11H20.8C21.2 11 21.5 11.3 21.4 11.7L21.2 13.8C21 16.6 18.8 18.8 16 18.8H8C5.2 18.8 3 16.6 2.8 13.8L2.6 11.7C2.5 11.3 2.8 11 3.2 11Z'

export const bath = /*#__PURE__*/ make({
  id: 'bath',
  name: 'Bath',
  category: 'home',
  tags: ['bathtub', 'bathroom', 'wash', 'relax', 'spa'],
  layers: [
    { part: 'bubbles', lines: circle(12.6, 7.6, 1.5) + circle(16.4, 5.6, 1.1) + circle(18.4, 8.6, 0.8), w: 1.3, hidden: true },
    { lines: 'M5.6 11V5.4C5.6 4.2 6.5 3.4 7.6 3.4C8.7 3.4 9.4 4.2 9.4 5.2M6.6 18.8L5.8 20.8M17.4 18.8L18.2 20.8', w: 1.7 },
    { part: 'tub', shape: TUB, line: scaleAbs(TUB, 0.92, 12, 14.6), glint: 'M5 14.2C5.3 15.2 5.9 16 6.6 16.5' },
  ],
  pivots: { tub: [12, 18.8], bubbles: [15.4, 9] },
  motion: [
    M.stretchY('tub', -0.08, { stiffness: 280, damping: 8 }),
    M.appear('bubbles', { delay: 0.04, stiffness: 26 }),
    M.fromY('bubbles', 4, { delay: 0.04, stiffness: 40, damping: 8, hit: H.start }),
    M.pop('bubbles', -0.5, { delay: 0.04, stiffness: 200, damping: 8 }),
  ],
  sound: { material: 'bubble', pitch: 560, gain: 0.8 },
})

/* ---------- shower ---------- */
export const shower = /*#__PURE__*/ make({
  id: 'shower',
  name: 'Shower',
  category: 'home',
  tags: ['bathroom', 'wash', 'water', 'clean', 'rain'],
  layers: [
    { lines: 'M4.4 21V6C4.4 4.2 5.8 2.8 7.6 2.8H8.6C10 2.8 11 3.8 11 5.2V6.2', w: 1.8 },
    { part: 'drops', lines: 'M8.4 12.6L7.8 14.2M11 12.6V14.2M13.6 12.6L14.2 14.2M7.6 16.8L7 18.4M11 16.8V18.4M14.4 16.8L15 18.4', w: 1.6 },
    { part: 'head', shape: 'M7.2 10.4C7.2 8 8.9 6.2 11 6.2C13.1 6.2 14.8 8 14.8 10.4C14.8 10.8 14.5 11 14.1 11H7.9C7.5 11 7.2 10.8 7.2 10.4Z', glint: 'M8.8 9C9 8.4 9.4 8 9.9 7.7' },
  ],
  pivots: { head: [11, 6.2], drops: [11, 12] },
  motion: [
    M.swing('head', 8, { stiffness: 220, damping: 6 }),
    { part: 'drops', prop: 'opacity', from: -1, stiffness: 60, damping: 12, clamp: [0, 1] },
    M.fromY('drops', -4, { stiffness: 90, damping: 12, hit: H.at({ pitch: 1 }) }),
  ],
  sound: { material: 'drip', pitch: 900, gain: 0.7 },
})

/* ---------- toilet ---------- */
const BOWL_T = 'M4.2 9.8H19.8C20.2 9.8 20.4 10.1 20.4 10.5C20.2 13.8 17.8 16.4 14.6 17V20.2C14.6 20.8 14.2 21.2 13.6 21.2H10.4C9.8 21.2 9.4 20.8 9.4 20.2V17C6.2 16.4 3.8 13.8 3.6 10.5C3.6 10.1 3.8 9.8 4.2 9.8Z'

export const toilet = /*#__PURE__*/ make({
  id: 'toilet',
  name: 'Toilet',
  category: 'home',
  tags: ['bathroom', 'restroom', 'wc', 'loo', 'flush'],
  root: 'toilet',
  layers: [
    { part: 'tank', shape: roundRect(5.4, 2.6, 13.2, 5.8, 1.6), marks: 'M8.2 5.4H10.6', mw: 1.5, glint: 'M7.2 6.2V4.8' },
    { part: 'bowl', shape: BOWL_T, line: scaleAbs(BOWL_T, 0.93, 12, 14), marks: 'M6.2 11.8H17.8', mw: 1.4, glint: 'M6.2 13.8C6.6 14.6 7.2 15.2 8 15.6' },
  ],
  pivots: { toilet: [12, 21.2], tank: [12, 8.4] },
  motion: [
    M.hop('tank', -1.2, { stiffness: 480, damping: 6, hit: H.start }),
    M.swing('toilet', 4, { stiffness: 260, damping: 5 }),
  ],
  sound: { material: 'drop', pitch: 380, gain: 0.8 },
})

/* ---------- lamp ---------- */
export const lamp = /*#__PURE__*/ make({
  id: 'lamp',
  name: 'Lamp',
  category: 'home',
  tags: ['light', 'idea', 'desk lamp', 'bedside', 'on'],
  layers: [
    { part: 'rays', lines: 'M5.2 14L3.4 16.2M18.8 14L20.6 16.2M12 2.6V1.4', w: 1.6, hidden: true },
    { lines: 'M12 11.6V19.4', w: 1.8 },
    { shape: roundRect(7.4, 19.4, 9.2, 2.2, 1.1), accent: true },
    { part: 'chain', lines: 'M15.2 11.6V14.6', w: 1.2, shape: circle(15.2, 15.2, 0.9), accent: true },
    { part: 'shade', shape: roundedPolygon([[8.2, 3.4], [15.8, 3.4], [19.4, 11.6], [4.6, 11.6]], 1.1), line: roundedPolygon([[8.6, 4.2], [15.4, 4.2], [18.4, 10.8], [5.6, 10.8]], 0.9), glint: 'M8 9.6L9.2 6' },
  ],
  pivots: { shade: [12, 11.6], chain: [15.2, 11.6], rays: [12, 12] },
  motion: [
    M.hop('chain', 1.6, { stiffness: 420, damping: 8, hit: H.start }),
    M.flash('rays', { delay: 0.05 }),
    M.pop('rays', -0.3, { delay: 0.05, stiffness: 240, damping: 10 }),
    M.pop('shade', 0.06, { delay: 0.05, stiffness: 300, damping: 8 }),
  ],
  sound: { material: 'click', pitch: 1000, gain: 0.7 },
})

/* ---------- door ---------- */
export const door = /*#__PURE__*/ make({
  id: 'door',
  name: 'Door',
  category: 'home',
  tags: ['enter', 'exit', 'room', 'open', 'entrance'],
  layers: [
    { lines: 'M4.6 20.8V4.2C4.6 3.3 5.3 2.6 6.2 2.6H17.8C18.7 2.6 19.4 3.3 19.4 4.2V20.8M2.6 21.2H21.4', w: 1.7 },
    { part: 'door', shape: roundRect(6.8, 4.8, 10.4, 16, 1), dots: circle(9.4, 13, 1.1), glint: 'M15.4 7V9.6' },
  ],
  pivots: { door: [17.2, 12.8] },
  motion: [{ part: 'door', prop: 'scaleX', kick: -0.55, stiffness: 100, damping: 8, hit: H.land(1, 0.4) }],
  sound: { material: 'latch', pitch: 700, gain: 0.8 },
})

/* ---------- frame ---------- */
export const frame = /*#__PURE__*/ make({
  id: 'frame',
  name: 'Frame',
  category: 'home',
  tags: ['picture', 'photo', 'image', 'gallery', 'art'],
  root: 'frame',
  layers: [
    { lines: 'M8.2 5.4L12 2.2L15.8 5.4', w: 1.4 },
    { part: 'border', shape: roundRect(3, 5.4, 18, 15.6, 2.4) + roundRect(5.8, 8.2, 12.4, 10, 0.8), rule: 'evenodd', line: roundRect(3.8, 6.2, 16.4, 14, 2), glint: 'M4.6 16.4V10.4' },
    { part: 'pic', shape: roundedPolygon([[6.8, 17.2], [10.2, 12], [12.6, 15], [14.2, 13.4], [17.2, 17.2]], 0.6) + circle(14.6, 10.8, 1.2), accent: true },
  ],
  pivots: { frame: [12, 2.4] },
  motion: [M.swing('frame', 10, { stiffness: 100, damping: 5, hit: H.ends(3, 0.3) })],
  sound: { material: 'wood', pitch: 820, gain: 0.7 },
})

/* ---------- hanger ---------- */
const HANGER = roundedPolygon([[12, 7], [21.6, 15.2], [21.6, 17.2], [2.4, 17.2], [2.4, 15.2]], 1) + roundedPolygon([[12, 9.4], [18.6, 15], [5.4, 15]], 0.5)

export const hanger = /*#__PURE__*/ make({
  id: 'hanger',
  name: 'Hanger',
  category: 'home',
  tags: ['clothes', 'wardrobe', 'closet', 'fashion', 'cloakroom'],
  root: 'hanger',
  layers: [
    { lines: 'M12 7.6V6.4C12 5.8 12.4 5.4 12.9 5.1C13.8 4.6 14.2 3.8 13.8 3C13.4 2.2 12.4 2 11.6 2.4C11.1 2.7 10.8 3.2 10.8 3.8', w: 1.6 },
    { part: 'bar', shape: HANGER, rule: 'evenodd', line: roundedPolygon([[12, 8.2], [20.6, 16.1], [3.4, 16.1]], 0.9), glint: 'M5.6 14L8.4 11.6' },
  ],
  pivots: { hanger: [12.2, 2.6] },
  motion: [
    M.swing('hanger', -12, { stiffness: 110, damping: 5, hit: H.ends(3, 0.3) }),
    M.nudge('hanger', 1.2, { stiffness: 140, damping: 7 }),
  ],
  sound: { material: 'wood', pitch: 1000, gain: 0.6 },
})

/* ---------- shirt ---------- */
const SHIRT =
  'M8.6 3.4L4 5.4C3.4 5.7 3.1 6.3 3.3 6.9L4.4 10.2C4.6 10.8 5.2 11.1 5.8 10.9L7 10.5V19.6C7 20.4 7.6 21 8.4 21H15.6C16.4 21 17 20.4 17 19.6V10.5L18.2 10.9' +
  'C18.8 11.1 19.4 10.8 19.6 10.2L20.7 6.9C20.9 6.3 20.6 5.7 20 5.4L15.4 3.4C15.4 4.9 13.9 6.2 12 6.2C10.1 6.2 8.6 4.9 8.6 3.4Z'

export const shirt = /*#__PURE__*/ make({
  id: 'shirt',
  name: 'Shirt',
  category: 'home',
  tags: ['t-shirt', 'clothes', 'fashion', 'apparel', 'merch'],
  layers: [{ part: 'shirt', shape: SHIRT, line: scaleAbs(SHIRT, 0.93, 12, 12), marks: 'M7.2 9.6V10.6M16.8 9.6V10.6', mw: 1.2, glint: 'M8.8 17.8V12.8' }],
  pivots: { shirt: [12, 3.6] },
  motion: [
    M.swing('shirt', 9, { stiffness: 120, damping: 5, hit: H.ends(2, 0.3) }),
    M.stretchX('shirt', -0.1, { stiffness: 200, damping: 6 }),
  ],
  sound: { material: 'air', pitch: 720, gain: 0.7 },
})

/* ---------- shoe ---------- */
const UPPER =
  'M2.6 15.4V9.2C2.6 8.4 3.2 7.8 4 7.8C5.4 7.8 6.4 8.6 7.6 9.4C8.6 10 9.8 9.8 10.4 8.8L11.8 6.6C12.2 6 13 5.8 13.6 6.2L15.6 7.6C16 7.9 16.2 8.4 16.2 8.9V10C16.2 11 17 11.8 18 12L19.8 12.4' +
  'C21 12.7 21.8 13.7 21.8 14.9V15.4Z'

export const shoe = /*#__PURE__*/ make({
  id: 'shoe',
  name: 'Shoe',
  category: 'home',
  tags: ['sneaker', 'run', 'fitness', 'fashion', 'walk'],
  root: 'shoe',
  layers: [
    { part: 'sole', shape: roundRect(2.4, 16.4, 19.6, 3.4, 1.5), accent: true },
    { part: 'upper', shape: UPPER, marks: 'M12.4 9.4L14.2 10.6M11.4 11L13.2 12.2', mw: 1.3, glint: 'M4.4 13.6V10.6' },
  ],
  pivots: { shoe: [12, 19.8] },
  motion: [
    M.hop('shoe', -3.4, { stiffness: 170, damping: 9, hit: H.land(2, 0.3) }),
    M.swing('shoe', -8, { stiffness: 160, damping: 7 }),
  ],
  sound: { material: 'thud', pitch: 480, gain: 0.8 },
})

/* ---------- glasses ---------- */
export const glasses = /*#__PURE__*/ make({
  id: 'glasses',
  name: 'Glasses',
  category: 'home',
  tags: ['eyewear', 'read', 'view', 'nerd', 'vision'],
  root: 'specs',
  layers: [
    { lines: 'M10.6 12.6C11.4 11.8 12.6 11.8 13.4 12.6M3 12.2L2 8.8M21 12.2L22 8.8', w: 1.6 },
    { part: 'lenses', shape: circle(6.8, 13.6, 3.9) + circle(17.2, 13.6, 3.9), glint: 'M4.6 12.8C4.8 11.8 5.4 11 6.2 10.6' },
  ],
  pivots: { specs: [12, 12.6] },
  motion: [
    M.hop('specs', -2.4, { stiffness: 200, damping: 8, hit: H.land(1, 0.4) }),
    M.swing('specs', 8, { stiffness: 170, damping: 6 }),
  ],
  sound: { material: 'click', pitch: 1250, gain: 0.7 },
})

/* ---------- hat ---------- */
const HAT =
  'M6.6 13.4V8.6C6.6 6.2 8.2 4.4 10.4 4.8L12 5.4L13.6 4.8C15.8 4.4 17.4 6.2 17.4 8.6V13.4C19.8 13.6 21.4 14.4 21.4 15.6C21.4 17.4 17.2 18.8 12 18.8' +
  'C6.8 18.8 2.6 17.4 2.6 15.6C2.6 14.4 4.2 13.6 6.6 13.4Z'

export const hat = /*#__PURE__*/ make({
  id: 'hat',
  name: 'Hat',
  category: 'home',
  tags: ['fedora', 'fashion', 'gentleman', 'detective', 'style'],
  root: 'hat',
  layers: [{ part: 'hat', shape: HAT, line: scaleAbs(HAT, 0.93, 12, 12), marks: 'M6.8 11.4H17.2', mw: 1.6, glint: 'M8.4 9.6C8.4 8.4 8.8 7.4 9.6 6.8' }],
  pivots: { hat: [3.4, 16] },
  motion: [
    M.hop('hat', -2.6, { stiffness: 150, damping: 8, hit: H.land(1, 0.4) }),
    M.swing('hat', -12, { stiffness: 130, damping: 7 }),
  ],
  sound: { material: 'thud', pitch: 560, gain: 0.6 },
})

/* ---------- backpack ---------- */
export const backpack = /*#__PURE__*/ make({
  id: 'backpack',
  name: 'Backpack',
  category: 'home',
  tags: ['bag', 'school', 'travel', 'hiking', 'rucksack'],
  root: 'pack',
  layers: [
    { lines: 'M9.4 5.6V4.4C9.4 3.4 10.2 2.6 11.2 2.6H12.8C13.8 2.6 14.6 3.4 14.6 4.4V5.6', w: 1.7 },
    { part: 'bag', shape: roundRect(4.6, 5.4, 14.8, 15.8, 4.2), line: roundRect(5.2, 6, 13.6, 14.6, 3.8), marks: roundRect(8, 12.6, 8, 5.6, 1.4) + 'M8 14.8H16M10.8 9.2H13.2', mw: 1.4, glint: 'M6.6 14.6V10.2' },
  ],
  pivots: { pack: [12, 2.6] },
  motion: [
    M.hop('pack', -2.4, { stiffness: 200, damping: 8, hit: H.start }),
    M.swing('pack', 9, { stiffness: 130, damping: 5 }),
  ],
  sound: { material: 'ratchet', pitch: 1000, gain: 0.6 },
})

/* ---------- basket ---------- */
const BASKET = 'M3 10.4H21C21.6 10.4 22 11 21.8 11.6L19.6 19.8C19.4 20.5 18.8 21 18.1 21H5.9C5.2 21 4.6 20.5 4.4 19.8L2.2 11.6C2 11 2.4 10.4 3 10.4Z'

export const basket = /*#__PURE__*/ make({
  id: 'basket',
  name: 'Basket',
  category: 'home',
  tags: ['shopping', 'cart', 'picnic', 'buy', 'groceries'],
  root: 'basket',
  layers: [
    { part: 'handle', lines: 'M6 10C6 6.2 8.6 3.4 12 3.4C15.4 3.4 18 6.2 18 10', w: 1.8 },
    { part: 'body', shape: BASKET, line: scaleAbs(BASKET, 0.92, 12, 15.4), marks: 'M8.2 13.2V18.4M12 13.2V18.4M15.8 13.2V18.4', mw: 1.4, glint: 'M4.6 12.6L5.4 15.4' },
  ],
  pivots: { basket: [12, 21], handle: [12, 10] },
  motion: [
    M.fromY('basket', -5, { stiffness: 190, damping: 11, hit: H.land(1, 0.4) }),
    M.swing('handle', 14, { stiffness: 160, damping: 5, delay: 0.08 }),
  ],
  sound: { material: 'wood', pitch: 620, gain: 0.8 },
})

/* ---------- broom ---------- */
const BROOM_TILT = 32
const broomT = (d) => shift(turn(d, BROOM_TILT, 12, 12), 0, -0.8)
const BRISTLES = 'M9 13.8H15L17.2 20.2C17.4 20.8 17 21.4 16.4 21.4H7.6C7 21.4 6.6 20.8 6.8 20.2Z'

export const broom = /*#__PURE__*/ make({
  id: 'broom',
  name: 'Broom',
  category: 'home',
  tags: ['clean', 'sweep', 'tidy', 'clear', 'chores'],
  layers: [
    { part: 'dust', lines: circle(3.4, 20.6, 0.6) + circle(5.6, 21.6, 0.4) + circle(2.4, 17.6, 0.45), w: 1.2, hidden: true },
    {
      part: 'broom',
      lines: broomT('M12 2.4L12 11.6'),
      w: 1.9,
      shape: broomT(BRISTLES),
      marks: broomT('M10.4 16L9.8 20M12 16L12 20M13.6 16L14.2 20'),
      mw: 1.2,
      glint: broomT('M9.4 15.4L8.6 18'),
    },
    { part: 'band', shape: broomT(roundRect(9.2, 11.4, 5.6, 2, 0.8)), accent: true },
  ],
  pivots: { broom: [17.3, 3.3], band: [17.3, 3.3], dust: [4, 20] },
  motion: [
    M.swing('broom', 16, { stiffness: 110, damping: 6, hit: H.ends(2, 0.3) }),
    { part: 'band', prop: 'rotate', follow: { of: 'broom' } },
    M.flash('dust', { delay: 0.1 }),
    M.fromX('dust', 3, { delay: 0.1, stiffness: 60, damping: 10 }),
  ],
  sound: { material: 'paper', pitch: 760, gain: 0.8 },
})

/* ---------- candle ---------- */
export const candle = /*#__PURE__*/ make({
  id: 'candle',
  name: 'Candle',
  category: 'home',
  tags: ['light', 'flame', 'calm', 'birthday', 'romantic'],
  layers: [
    { part: 'flame', shape: 'M12 2.6C13.7 4.4 14.5 5.8 14.5 7.1C14.5 8.5 13.4 9.5 12 9.5C10.6 9.5 9.5 8.5 9.5 7.1C9.5 5.8 10.3 4.4 12 2.6Z', accent: true },
    { lines: 'M12 9.6V10.8', w: 1.4 },
    { shape: roundRect(5, 20, 14, 1.8, 0.9), accent: true },
    { part: 'wax', shape: roundRect(8, 11, 8, 8.4, 1.6), marks: 'M10.4 11.6V14.4', mw: 1.4, glint: 'M9.6 17.6V16' },
  ],
  pivots: { flame: [12, 9.4] },
  motion: [
    { part: 'flame', prop: 'scaleY', kick: 0.35, stiffness: 220, damping: 4, hit: H.start },
    M.swing('flame', 12, { stiffness: 160, damping: 3 }),
    { part: 'flame', prop: 'scaleX', kick: -0.2, stiffness: 300, damping: 5 },
  ],
  sound: { material: 'air', pitch: 460, gain: 0.7 },
})

export const setJ = [
  burger, fries, donut, iceCream, cookie, carrot, cherry, grapes, lemon, banana, avocado, bread, cheese, sushi, noodles,
  taco, popcorn, candy, lollipop, wine, beer, cocktail, tea, bottle, chefHat, utensils, cookingPot, fridge, sofa, bed,
  bath, shower, toilet, lamp, door, frame, hanger, shirt, shoe, glasses, hat, backpack, basket, broom, candle,
]
