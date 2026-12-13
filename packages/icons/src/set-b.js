/* Set B: everyday interface. Built with the icon factory (see _make.js). */
import { make, M, H } from './_make.js'
import { circle, roundRect, roundedPolygon, scaleAbs } from './_kit.js'

const n = (v) => +v.toFixed(2)
/** Rotates a point about (cx, cy); positive degrees turn clockwise on screen. */
const rot = ([x, y], deg, cx = 12, cy = 12) => {
  const a = (deg * Math.PI) / 180
  return [n(cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a)), n(cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a))]
}
const pt = ([x, y]) => `${x} ${y}`
/** A point on a circle; 0° is to the right, angles turn clockwise on screen. */
const onCircle = (deg, r, cx = 12, cy = 12) => {
  const a = (deg * Math.PI) / 180
  return [n(cx + Math.cos(a) * r), n(cy + Math.sin(a) * r)]
}
/** A ring (two circles, even-odd). */
const ring = (cx, cy, ro, ri) => circle(cx, cy, ro) + circle(cx, cy, ri)
/** A stadium (pill) around centre c, along direction `deg`: caps of radius r whose centres sit `l` from c. */
const stadium = ([cx, cy], l, r, deg) => {
  const a = (deg * Math.PI) / 180
  const d = [Math.cos(a), Math.sin(a)]
  const p = [-Math.sin(a), Math.cos(a)]
  const at = (sl, sr) => [n(cx + d[0] * l * sl + p[0] * r * sr), n(cy + d[1] * l * sl + p[1] * r * sr)]
  return `M${pt(at(1, 1))}A${r} ${r} 0 0 0 ${pt(at(1, -1))}L${pt(at(-1, -1))}A${r} ${r} 0 0 0 ${pt(at(-1, 1))}Z`
}

/* ---------- home ---------- */
const ROOF = roundedPolygon([[12, 2.6], [21.4, 10.4], [19.7, 12.2], [12, 5.9], [4.3, 12.2], [2.6, 10.4]], 0.9)
const HOUSE = roundedPolygon([[12, 7.7], [18.4, 13], [18.4, 21], [5.6, 21], [5.6, 13]], 1.2)
const DOOR = 'M10 21.6V17C10 15.9 10.9 15 12 15C13.1 15 14 15.9 14 17V21.6Z'

export const home = /*#__PURE__*/ make({
  id: 'home',
  name: 'Home',
  category: 'interface',
  tags: ['house', 'start', 'main', 'dashboard', 'building'],
  layers: [
    { part: 'house', shape: HOUSE, dots: DOOR, glint: 'M7.3 15.6C7.4 14.8 7.8 14.1 8.4 13.6' },
    { part: 'roof', shape: ROOF, line: 'M3.6 11.2L12 4.2L20.4 11.2', accent: true },
  ],
  pivots: { house: [12, 21], roof: [12, 8] },
  motion: [
    M.hop('roof', -4, { stiffness: 160, damping: 7, hit: H.land(1, 0.3) }),
    M.swing('roof', -6, { stiffness: 150, damping: 7 }),
    { part: 'house', prop: 'scaleY', kick: -0.14, stiffness: 260, damping: 9, delay: 0.12 },
  ],
  sound: { material: 'wood', pitch: 640, gain: 0.8 },
})

/* ---------- user ---------- */
const HEAD = circle(12, 7.6, 4.3)
const SHOULDERS = 'M4 19.8C4 16.2 7.5 13.6 12 13.6C16.5 13.6 20 16.2 20 19.8C20 20.6 19.4 21.2 18.6 21.2H5.4C4.6 21.2 4 20.6 4 19.8Z'

export const user = /*#__PURE__*/ make({
  id: 'user',
  name: 'User',
  category: 'people',
  tags: ['person', 'profile', 'account', 'avatar', 'me'],
  layers: [
    { part: 'body', shape: SHOULDERS, glint: 'M6.3 18.4C6.8 17.2 7.8 16.3 9.2 15.8' },
    { part: 'head', shape: HEAD, glint: 'M9.4 7C9.6 6 10.3 5.2 11.2 4.9' },
  ],
  pivots: { body: [12, 21.2], head: [12, 11.9] },
  motion: [
    M.hop('head', -3.2, { stiffness: 180, damping: 7, hit: H.start }),
    M.swing('head', 14, { stiffness: 140, damping: 7, delay: 0.05 }),
    M.stretchY('body', -0.14, { stiffness: 260, damping: 9, delay: 0.04 }),
  ],
  sound: { material: 'bubble', pitch: 720, gain: 0.8 },
})

/* ---------- users ---------- */
const FRONT_BODY = 'M2.4 19.9C2.4 16.9 5.3 14.6 9.2 14.6C13.1 14.6 16 16.9 16 19.9C16 20.6 15.5 21.1 14.8 21.1H3.6C2.9 21.1 2.4 20.6 2.4 19.9Z'
const BACK_BODY = 'M15.3 13C15.8 12.9 16.4 12.8 17 12.8C19.6 12.8 21.6 14.7 21.6 17.3C21.6 17.9 21.2 18.3 20.6 18.3H18.3C18 16.2 16.9 14.3 15.3 13Z'
const FRONT = circle(9.2, 8.4, 3.6) + FRONT_BODY
const BACK = circle(17, 6.6, 2.8) + BACK_BODY
const FRONT_LINE = circle(9.2, 8.4, 3.1) + scaleAbs(FRONT_BODY, 0.88, 9.2, 18)
const BACK_LINE = circle(17, 6.6, 2.3) + scaleAbs(BACK_BODY, 0.84, 18.4, 15.6)

export const users = /*#__PURE__*/ make({
  id: 'users',
  name: 'Users',
  category: 'people',
  tags: ['people', 'team', 'group', 'friends', 'members'],
  layers: [
    { part: 'back', shape: BACK, line: BACK_LINE, glint: 'M15.1 6.2C15.3 5.5 15.8 5 16.4 4.8' },
    { part: 'front', shape: FRONT, line: FRONT_LINE, glint: 'M7 7.8C7.2 6.9 7.8 6.2 8.6 5.9' },
  ],
  pivots: { back: [17.6, 18.4], front: [9.2, 21.1] },
  motion: [
    M.stretchY('front', -0.16, { stiffness: 260, damping: 9, hit: H.start }),
    M.hop('back', -3, { stiffness: 180, damping: 8, delay: 0.09, hit: H.land(1, 0.3) }),
  ],
  sound: { material: 'pop', pitch: 620, gain: 0.8 },
})

/* ---------- plus, minus, close ---------- */
export const plus = /*#__PURE__*/ make({
  id: 'plus',
  name: 'Plus',
  category: 'interface',
  tags: ['add', 'new', 'create', 'more'],
  layers: [{ part: 'plus', lines: 'M12 5V19M5 12H19', w: 2.2 }],
  motion: [
    M.spin('plus', -90, { stiffness: 90, damping: 10 }),
    M.pop('plus', -0.35, { stiffness: 260, damping: 9, hit: H.start }),
  ],
  sound: { material: 'pop', pitch: 900, gain: 0.7 },
})

export const minus = /*#__PURE__*/ make({
  id: 'minus',
  name: 'Minus',
  category: 'interface',
  tags: ['remove', 'subtract', 'less', 'collapse'],
  layers: [{ part: 'minus', lines: 'M5 12H19', w: 2.2 }],
  motion: [
    M.stretchX('minus', -0.55, { stiffness: 240, damping: 8, hit: H.start }),
    M.hop('minus', 1.6, { stiffness: 220, damping: 8 }),
  ],
  sound: { material: 'pop', pitch: 640, gain: 0.7 },
})

export const close = /*#__PURE__*/ make({
  id: 'close',
  name: 'Close',
  category: 'interface',
  tags: ['x', 'cancel', 'dismiss', 'exit', 'delete'],
  layers: [{ part: 'x', lines: 'M6.5 6.5L17.5 17.5M17.5 6.5L6.5 17.5', w: 2.2 }],
  motion: [
    M.swing('x', 24, { stiffness: 200, damping: 7 }),
    M.pop('x', -0.3, { stiffness: 280, damping: 10, hit: H.start }),
  ],
  sound: { material: 'click', pitch: 1000, gain: 0.8 },
})

/* ---------- menu ---------- */
export const menu = /*#__PURE__*/ make({
  id: 'menu',
  name: 'Menu',
  category: 'interface',
  tags: ['hamburger', 'navigation', 'list', 'more', 'options'],
  layers: [
    { part: 'l1', lines: 'M4.5 6.5H19.5', w: 2.1 },
    { part: 'l2', lines: 'M4.5 12H19.5', w: 2.1 },
    { part: 'l3', lines: 'M4.5 17.5H19.5', w: 2.1 },
  ],
  pivots: { l1: [4.5, 6.5], l2: [4.5, 12], l3: [4.5, 17.5] },
  motion: [
    M.stretchX('l1', -0.45, { stiffness: 220, damping: 9, hit: H.start }),
    M.stretchX('l2', -0.6, { stiffness: 220, damping: 9, delay: 0.06 }),
    M.stretchX('l3', -0.3, { stiffness: 220, damping: 9, delay: 0.12, hit: H.at({ pitch: 1.15, gain: 0.6 }) }),
  ],
  sound: { material: 'paper', pitch: 1100, gain: 0.7 },
})

/* ---------- grid ---------- */
const TILE = (x, y) => roundRect(x, y, 7.6, 7.6, 2.2)

export const grid = /*#__PURE__*/ make({
  id: 'grid',
  name: 'Grid',
  category: 'interface',
  tags: ['apps', 'layout', 'tiles', 'dashboard', 'gallery'],
  layers: [
    { part: 't1', shape: TILE(3, 3), glint: 'M4.8 7.2C4.8 5.9 5.6 5 6.8 4.8' },
    { part: 't2', shape: TILE(13.4, 3) },
    { part: 't3', shape: TILE(3, 13.4) },
    { part: 't4', shape: TILE(13.4, 13.4) },
  ],
  pivots: { t1: [6.8, 6.8], t2: [17.2, 6.8], t3: [6.8, 17.2], t4: [17.2, 17.2] },
  motion: [
    M.pop('t1', -0.35, { stiffness: 300, damping: 10, hit: H.start }),
    M.pop('t2', -0.35, { stiffness: 300, damping: 10, delay: 0.05 }),
    M.pop('t3', -0.35, { stiffness: 300, damping: 10, delay: 0.05 }),
    M.pop('t4', -0.35, { stiffness: 300, damping: 10, delay: 0.1, hit: H.at({ pitch: 1.2, gain: 0.6 }) }),
  ],
  sound: { material: 'blip', pitch: 900, gain: 0.6 },
})

/* ---------- filter ---------- */
const FUNNEL = roundedPolygon([[2.8, 4], [21.2, 4], [14.2, 12.4], [14.2, 19.3], [9.8, 21.4], [9.8, 12.4]], 1.1)

export const filter = /*#__PURE__*/ make({
  id: 'filter',
  name: 'Filter',
  category: 'interface',
  tags: ['funnel', 'sort', 'refine', 'narrow'],
  layers: [{ part: 'funnel', shape: FUNNEL, line: scaleAbs(FUNNEL, 0.9, 12, 12.4), glint: 'M5.4 5.6H8.6' }],
  pivots: { funnel: [12, 4] },
  motion: [
    M.swing('funnel', 10, { stiffness: 130, damping: 6, hit: H.ends(2, 0.3) }),
    M.stretchY('funnel', -0.12, { stiffness: 260, damping: 9 }),
  ],
  sound: { material: 'drip', pitch: 820, gain: 0.7 },
})

/* ---------- sliders ---------- */
const KNOBS = [
  [15, 6],
  [8.6, 12],
  [13.6, 18],
]
const TRACKS = KNOBS.map(([x, y]) => `M3.6 ${y}H${n(x - 3.9)}M${n(x + 3.9)} ${y}H20.4`).join('')

export const sliders = /*#__PURE__*/ make({
  id: 'sliders',
  name: 'Sliders',
  category: 'interface',
  tags: ['settings', 'adjust', 'controls', 'mixer', 'preferences'],
  layers: [
    { lines: TRACKS, w: 1.9 },
    { part: 'k1', shape: circle(...KNOBS[0], 2.6), glint: 'M13.4 5.6C13.6 4.9 14.1 4.4 14.7 4.2' },
    { part: 'k2', shape: circle(...KNOBS[1], 2.6) },
    { part: 'k3', shape: circle(...KNOBS[2], 2.6) },
  ],
  motion: [
    M.nudge('k1', -4.4, { stiffness: 170, damping: 8, hit: H.land(1, 0.3) }),
    M.nudge('k2', 4.4, { stiffness: 170, damping: 8, delay: 0.06, hit: H.land(1, 0.4) }),
    M.nudge('k3', -3.4, { stiffness: 170, damping: 8, delay: 0.12 }),
  ],
  sound: { material: 'click', pitch: 1300, gain: 0.7 },
})

/* ---------- refresh ---------- */
const arrowArc = (a0, a1, r = 7.4, wing = 2.5) => {
  const s = onCircle(a0, r)
  const e = onCircle(a1, r)
  const t = [-Math.sin((a1 * Math.PI) / 180), Math.cos((a1 * Math.PI) / 180)]
  const nr = [Math.cos((a1 * Math.PI) / 180), Math.sin((a1 * Math.PI) / 180)]
  const w1 = [n(e[0] - t[0] * wing + nr[0] * wing), n(e[1] - t[1] * wing + nr[1] * wing)]
  const w2 = [n(e[0] - t[0] * wing - nr[0] * wing), n(e[1] - t[1] * wing - nr[1] * wing)]
  return `M${pt(s)}A${r} ${r} 0 0 1 ${pt(e)}M${pt(w1)}L${pt(e)}L${pt(w2)}`
}

export const refresh = /*#__PURE__*/ make({
  id: 'refresh',
  name: 'Refresh',
  category: 'interface',
  tags: ['reload', 'sync', 'update', 'repeat', 'rotate'],
  layers: [{ part: 'arrows', lines: arrowArc(200, 330) + arrowArc(20, 150), w: 2 }],
  motion: [
    M.spin('arrows', -200, { stiffness: 42, damping: 9, hit: H.start }),
    M.pop('arrows', -0.15, { stiffness: 200, damping: 10 }),
  ],
  sound: { material: 'air', pitch: 820, gain: 0.7 },
})

/* ---------- upload ---------- */
const UP_ARROW = roundedPolygon([[12, 2.6], [18.3, 8.9], [14.2, 8.9], [14.2, 14.8], [9.8, 14.8], [9.8, 8.9], [5.7, 8.9]], 1)

export const upload = /*#__PURE__*/ make({
  id: 'upload',
  name: 'Upload',
  category: 'interface',
  tags: ['upload', 'send', 'export', 'share', 'arrow'],
  layers: [
    { lines: 'M3.8 14.6V17.4C3.8 19.1 5.1 20.4 6.8 20.4H17.2C18.9 20.4 20.2 19.1 20.2 17.4V14.6', w: 2 },
    { part: 'arrow', shape: UP_ARROW, line: scaleAbs(UP_ARROW, 0.9, 12, 9), glint: 'M8.2 7.8L10.2 5.8' },
  ],
  pivots: { arrow: [12, 14.8] },
  motion: [
    M.fromY('arrow', 4.5, { stiffness: 140, damping: 8, hit: H.start }),
    M.stretchY('arrow', 0.25, { stiffness: 260, damping: 8 }),
  ],
  sound: { material: 'rocket', pitch: 1100, gain: 0.6 },
})

/* ---------- link ---------- */
const LINK_DEG = -45
const LINK_D = [Math.cos((LINK_DEG * Math.PI) / 180), Math.sin((LINK_DEG * Math.PI) / 180)]
const along = (s) => [n(12 + LINK_D[0] * s), n(12 + LINK_D[1] * s)]
const linkShape = (s) => stadium(along(s), 1.4, 3, LINK_DEG) + stadium(along(s), 1.4, 1.1, LINK_DEG)
const linkLine = (s) => stadium(along(s), 1.4, 2.05, LINK_DEG)

export const link = /*#__PURE__*/ make({
  id: 'link',
  name: 'Link',
  category: 'interface',
  tags: ['chain', 'url', 'connect', 'attach', 'hyperlink'],
  layers: [
    { part: 'bar', lines: `M${pt(along(-3.8))}L${pt(along(3.8))}`, w: 1.9 },
    { part: 'a', shape: linkShape(-5.3), rule: 'evenodd', line: linkLine(-5.3), glint: 'M5 13.6C5.2 12.8 5.6 12.3 6.2 11.9' },
    { part: 'b', shape: linkShape(5.3), rule: 'evenodd', line: linkLine(5.3) },
  ],
  motion: [
    M.nudge('a', -2.4, { stiffness: 240, damping: 8 }),
    M.hop('a', 2.4, { stiffness: 240, damping: 8 }),
    M.nudge('b', 2.4, { stiffness: 240, damping: 8, hit: H.land(1, 0.3) }),
    M.hop('b', -2.4, { stiffness: 240, damping: 8 }),
    { part: 'bar', prop: 'scale', kick: 0.35, stiffness: 240, damping: 8 },
  ],
  sound: { material: 'latch', pitch: 900, gain: 0.8 },
})

/* ---------- paperclip ---------- */
const clipPath = (deg = 40, s = 0.92) => {
  const P = ([x, y]) => pt(rot([n(12 + (x - 12) * s), n(12.1 + (y - 12.1) * s)], deg, 12, 12.1))
  const R = (r) => n(r * s)
  return (
    `M${P([10, 8.5])}L${P([10, 16])}A${R(2)} ${R(2)} 0 0 0 ${P([14, 16])}` +
    `L${P([14, 6])}A${R(3.25)} ${R(3.25)} 0 0 0 ${P([7.5, 6])}` +
    `L${P([7.5, 17])}A${R(4.5)} ${R(4.5)} 0 0 0 ${P([16.5, 17])}L${P([16.5, 9.5])}`
  )
}

export const paperclip = /*#__PURE__*/ make({
  id: 'paperclip',
  name: 'Paperclip',
  category: 'interface',
  tags: ['attach', 'attachment', 'file', 'clip'],
  layers: [{ part: 'clip', lines: clipPath(), w: 1.9 }],
  motion: [M.swing('clip', 20, { stiffness: 200, damping: 5, hit: H.ends(2, 0.3) })],
  sound: { material: 'pluck', pitch: 700, gain: 0.7 },
})

/* ---------- pin (push pin) ---------- */
const PUSHPIN = roundedPolygon(
  [[7.4, 2.8], [16.6, 2.8], [16.6, 5.2], [14.6, 5.6], [14.8, 10.2], [18.4, 13.4], [18.4, 14.8], [5.6, 14.8], [5.6, 13.4], [9.2, 10.2], [9.4, 5.6], [7.4, 5.2]],
  0.7
)

export const pin = /*#__PURE__*/ make({
  id: 'pin',
  name: 'Pin',
  category: 'interface',
  tags: ['pushpin', 'stick', 'keep', 'favourite', 'board'],
  root: 'pin',
  layers: [
    { lines: 'M12 15V21.2', w: 1.9 },
    { part: 'tack', shape: PUSHPIN, glint: 'M10.6 7V9.6' },
  ],
  pivots: { pin: [12, 21.2], tack: [12, 14.8] },
  motion: [
    M.fromY('pin', -4, { stiffness: 260, damping: 13, hit: H.land(1, 0.3) }),
    { part: 'tack', prop: 'scaleY', kick: -0.2, stiffness: 300, damping: 9, delay: 0.1 },
  ],
  sound: { material: 'wood', pitch: 900, gain: 0.8 },
})

/* ---------- map pin ---------- */
const MAP_PIN =
  'M11.2 20.9C8.6 18.4 4.8 14.2 4.8 9.6C4.8 5.6 8 2.4 12 2.4C16 2.4 19.2 5.6 19.2 9.6C19.2 14.2 15.4 18.4 12.8 20.9C12.35 21.33 11.65 21.33 11.2 20.9Z'

export const mapPin = /*#__PURE__*/ make({
  id: 'mapPin',
  name: 'Map pin',
  category: 'travel',
  tags: ['location', 'place', 'marker', 'map', 'address'],
  layers: [{ part: 'pin', shape: MAP_PIN, dots: circle(12, 9.6, 2.7), glint: 'M7 9.2C7.2 7.4 8.2 6 9.6 5.2' }],
  pivots: { pin: [12, 21.2] },
  motion: [
    M.fromY('pin', -5, { stiffness: 220, damping: 11, hit: H.land(1, 0.3) }),
    { part: 'pin', prop: 'scaleY', kick: -0.2, stiffness: 300, damping: 9, delay: 0.12 },
    { part: 'pin', prop: 'scaleX', kick: 0.14, stiffness: 300, damping: 9, delay: 0.12 },
  ],
  sound: { material: 'drop', pitch: 650, gain: 0.8 },
})

/* ---------- compass ---------- */
const NEEDLE = roundedPolygon([rot([12, 5.8], 45), rot([14.3, 12], 45), rot([12, 18.2], 45), rot([9.7, 12], 45)], 0.6)

export const compass = /*#__PURE__*/ make({
  id: 'compass',
  name: 'Compass',
  category: 'travel',
  tags: ['navigation', 'direction', 'explore', 'north', 'safari'],
  layers: [
    { part: 'case', shape: ring(12, 12, 9.8, 7.4), rule: 'evenodd', line: circle(12, 12, 8.9), glint: 'M4 9.1A8.5 8.5 0 0 1 7.1 5' },
    { part: 'needle', shape: NEEDLE, dots: circle(12, 12, 0.9), accent: true },
  ],
  motion: [
    M.swing('needle', 45, { stiffness: 90, damping: 4.5, hit: H.ends(3, 0.3) }),
    M.pop('case', -0.08, { stiffness: 260, damping: 10 }),
  ],
  sound: { material: 'tin', pitch: 1100, gain: 0.6 },
})

/* ---------- globe ---------- */
export const globe = /*#__PURE__*/ make({
  id: 'globe',
  name: 'Globe',
  category: 'travel',
  tags: ['world', 'earth', 'web', 'language', 'internet'],
  layers: [
    {
      part: 'globe',
      shape: circle(12, 12, 9.6),
      line: circle(12, 12, 8.7),
      marks: 'M12 3.3C9.9 5.5 8.6 8.6 8.6 12C8.6 15.4 9.9 18.5 12 20.7C14.1 18.5 15.4 15.4 15.4 12C15.4 8.6 14.1 5.5 12 3.3ZM3.4 12H20.6',
      glint: 'M5.2 9.2C5.7 7.6 6.6 6.4 7.8 5.4',
    },
  ],
  motion: [
    M.swing('globe', 18, { stiffness: 90, damping: 6, hit: H.ends(2, 0.3) }),
    M.stretchX('globe', -0.1, { stiffness: 200, damping: 8 }),
  ],
  sound: { material: 'air', pitch: 450, gain: 0.8 },
})

/* ---------- calendar ---------- */
const CAL_HEAD = 'M3 9.2V7.6C3 5.9 4.3 4.6 6 4.6H18C19.7 4.6 21 5.9 21 7.6V9.2Z'
const CAL_PAGE = 'M3 10.6H21V18C21 19.7 19.7 21 18 21H6C4.3 21 3 19.7 3 18Z'
const CAL_DOTS = [7.5, 12, 16.5].flatMap((x) => [circle(x, 13.9, 1.05), circle(x, 17.5, 1.05)]).join('')

export const calendar = /*#__PURE__*/ make({
  id: 'calendar',
  name: 'Calendar',
  category: 'interface',
  tags: ['date', 'schedule', 'event', 'month', 'planner'],
  layers: [
    { part: 'head', shape: CAL_HEAD, accent: true, lines: 'M8 2.6V6.2M16 2.6V6.2', w: 2, line: 'M3.9 9.9V7.6C3.9 6.4 4.8 5.5 6 5.5H18C19.2 5.5 20.1 6.4 20.1 7.6V9.9Z' },
    { part: 'page', shape: CAL_PAGE, line: 'M3.9 10V18C3.9 19.3 4.8 20.1 6 20.1H18C19.2 20.1 20.1 19.3 20.1 18V10', dots: CAL_DOTS, glint: 'M4.8 15.4V12.6' },
  ],
  pivots: { head: [12, 9.2], page: [12, 10.6] },
  motion: [
    M.stretchY('page', -0.7, { stiffness: 200, damping: 10, hit: H.start }),
    M.hop('head', -1.8, { stiffness: 220, damping: 8, delay: 0.05 }),
  ],
  sound: { material: 'paper', pitch: 800, gain: 0.8 },
})

/* ---------- clock ---------- */
export const clock = /*#__PURE__*/ make({
  id: 'clock',
  name: 'Clock',
  category: 'interface',
  tags: ['time', 'hour', 'history', 'recent', 'schedule'],
  layers: [
    { part: 'face', shape: ring(12, 12, 9.8, 7.2), rule: 'evenodd', line: circle(12, 12, 8.9), glint: 'M4 9.1A8.5 8.5 0 0 1 7.1 5' },
    { part: 'hour', lines: 'M12 12L15 13.8', w: 2 },
    { part: 'minute', lines: 'M12 12V6.9', w: 2 },
  ],
  motion: [
    M.spin('minute', -360, { stiffness: 45, damping: 9, hit: H.land(2, 0.3) }),
    M.spin('hour', -30, { stiffness: 45, damping: 9 }),
    M.pop('face', -0.06, { stiffness: 260, damping: 10, hit: H.at({ gain: 0.6 }) }),
  ],
  sound: { material: 'ratchet', pitch: 1000, gain: 0.7 },
})

/* ---------- alarm clock ---------- */
const BELL_L = `M3.62 7.78A2.8 2.8 0 0 1 7.58 3.82Z`
const BELL_R = `M16.42 3.82A2.8 2.8 0 0 1 20.38 7.78Z`

export const alarm = /*#__PURE__*/ make({
  id: 'alarm',
  name: 'Alarm',
  category: 'interface',
  tags: ['alarm clock', 'wake', 'reminder', 'timer', 'ring'],
  root: 'alarm',
  layers: [
    {
      part: 'face',
      shape: ring(12, 13, 8, 5.8),
      rule: 'evenodd',
      line: circle(12, 13, 7.1),
      lines: 'M6.6 19.4L5.2 21.2M17.4 19.4L18.8 21.2',
      w: 1.9,
      glint: 'M5.1 11.3A7 7 0 0 1 7.3 7.8',
    },
    { part: 'hands', lines: 'M12 13V9.6M12 13L14.3 14.5', w: 1.9 },
    { part: 'bells', shape: BELL_L + BELL_R, accent: true },
  ],
  pivots: { alarm: [12, 13], hands: [12, 13], bells: [12, 13] },
  motion: [
    M.swing('alarm', 12, { stiffness: 420, damping: 6, hit: H.ends(3, 0.3) }),
    M.hop('bells', -1.2, { stiffness: 600, damping: 5 }),
    M.spin('hands', -60, { stiffness: 60, damping: 9 }),
  ],
  sound: { material: 'metal', pitch: 1500, gain: 0.8 },
})

/* ---------- hourglass ---------- */
const GLASS_BODY = 'M7.2 4.6H16.8C16.8 8.4 13.4 10.4 13.4 12C13.4 13.6 16.8 15.6 16.8 19.4H7.2C7.2 15.6 10.6 13.6 10.6 12C10.6 10.4 7.2 8.4 7.2 4.6Z'
const SAND = 'M9.5 8.2H14.5C13.9 9.4 12.8 10.4 12 11.1C11.2 10.4 10.1 9.4 9.5 8.2Z' + 'M8.6 18.4C9 16.7 10.4 15.7 12 15.1C13.6 15.7 15 16.7 15.4 18.4Z'

export const hourglass = /*#__PURE__*/ make({
  id: 'hourglass',
  name: 'Hourglass',
  category: 'interface',
  tags: ['time', 'wait', 'loading', 'timer', 'pending'],
  root: 'hourglass',
  layers: [
    { part: 'body', shape: GLASS_BODY, dots: SAND, glint: 'M8.7 5.9C8.9 7 9.4 7.8 10 8.5' },
    { part: 'caps', lines: 'M5.2 3.6H18.8M5.2 20.4H18.8', w: 2 },
  ],
  motion: [
    M.spin('hourglass', -180, { stiffness: 70, damping: 10, hit: H.land(1, 0.3) }),
    M.pop('hourglass', -0.15, { stiffness: 200, damping: 10 }),
  ],
  sound: { material: 'thud', pitch: 600, gain: 0.8 },
})

export const setB = [
  home,
  user,
  users,
  plus,
  minus,
  close,
  menu,
  grid,
  filter,
  sliders,
  refresh,
  upload,
  link,
  paperclip,
  pin,
  mapPin,
  compass,
  globe,
  calendar,
  clock,
  alarm,
  hourglass,
]
