/* Set C: everyday objects, money, charts and documents. Built with the icon factory (see _make.js). */
import { make, M, H } from './_make.js'
import { circle, roundRect, roundedPolygon, sparkle, scaleAbs } from './_kit.js'

const n = (v) => +v.toFixed(2)
/** Rotates a point about (cx, cy). */
const rot = ([x, y], deg, cx = 12, cy = 12) => {
  const a = (deg * Math.PI) / 180
  return [n(cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a)), n(cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a))]
}
/**
 * Rotates an absolute path (M L H V C Q A Z; arcs must be circular) about the grid centre, then moves it.
 * Used to draw a part level and tilt it onto the diagonal.
 */
const turn = (d, deg, dx = 0, dy = 0, s = 1) => {
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+/g)
  const P = (x, y) => {
    const [a, b] = rot([12 + (x - 12) * s, 12 + (y - 12) * s], deg)
    return `${n(a + dx)} ${n(b + dy)}`
  }
  let out = ''
  let i = 0
  let cx = 0
  let cy = 0
  let cmd = ''
  const num = () => +tokens[i++]
  while (i < tokens.length) {
    if (/[A-Za-z]/.test(tokens[i])) cmd = tokens[i++]
    if (cmd === 'Z') {
      out += 'Z'
      continue
    }
    if (cmd === 'M' || cmd === 'L') {
      cx = num()
      cy = num()
      out += `${cmd}${P(cx, cy)}`
    } else if (cmd === 'H') {
      cx = num()
      out += `L${P(cx, cy)}`
    } else if (cmd === 'V') {
      cy = num()
      out += `L${P(cx, cy)}`
    } else if (cmd === 'C') {
      const p = [num(), num(), num(), num(), num(), num()]
      ;[cx, cy] = [p[4], p[5]]
      out += `C${P(p[0], p[1])} ${P(p[2], p[3])} ${P(p[4], p[5])}`
    } else if (cmd === 'Q') {
      const p = [num(), num(), num(), num()]
      ;[cx, cy] = [p[2], p[3]]
      out += `Q${P(p[0], p[1])} ${P(p[2], p[3])}`
    } else if (cmd === 'A') {
      const [rx, ry, xr, la, sw] = [num(), num(), num(), num(), num()]
      cx = num()
      cy = num()
      out += `A${n(rx * s)} ${n(ry * s)} ${xr} ${la} ${sw} ${P(cx, cy)}`
    } else throw new Error(`turn: unsupported command ${cmd}`)
  }
  return out
}

/* ---------- eye ---------- */
const EYE =
  'M2.7 11.1C4.8 7.5 8.2 5.4 12 5.4C15.8 5.4 19.2 7.5 21.3 11.1C21.6 11.7 21.6 12.3 21.3 12.9C19.2 16.5 15.8 18.6 12 18.6C8.2 18.6 4.8 16.5 2.7 12.9C2.4 12.3 2.4 11.7 2.7 11.1Z'

export const eye = /*#__PURE__*/ make({
  id: 'eye',
  name: 'Eye',
  category: 'interface',
  tags: ['view', 'show', 'visible', 'watch', 'preview'],
  root: 'eye',
  layers: [
    { part: 'lid', shape: EYE, line: scaleAbs(EYE, 0.92, 12, 12), marks: circle(12, 12, 4.1), glint: 'M6.2 10.2C7.4 8.8 8.9 7.9 10.6 7.5' },
    { part: 'pupil', shape: circle(12, 12, 2.2), accent: true },
  ],
  pivots: { eye: [12, 12], lid: [12, 12], pupil: [12, 12] },
  motion: [
    M.stretchY('eye', -0.9, { stiffness: 200, damping: 13, hit: H.start }),
    M.nudge('pupil', 1.4, { stiffness: 90, damping: 7, delay: 0.16, hit: H.at({ pitch: 1.3, gain: 0.5 }) }),
  ],
  sound: { material: 'click', pitch: 900, gain: 0.6 },
})

/* ---------- key ---------- */
const KEY_FLAT =
  'M10.78 10.6H20.2Q21.2 10.6 21.2 11.6V14.6Q21.2 15.5 20.3 15.5H19.9Q19.2 15.5 19.2 14.8V13.4H18.2V15.8Q18.2 16.6 17.4 16.6H16.8Q16 16.6 16 15.8V13.4H10.78A4.5 4.5 0 1 1 10.78 10.6Z'
const KEY = turn(KEY_FLAT, -45, 0, -0.55, 1.1)
const KEY_HOLE = (() => {
  const [x, y] = rot([12 + (5.6 - 12) * 1.1, 12], -45)
  return circle(x, n(y - 0.55), 0.85)
})()

export const key = /*#__PURE__*/ make({
  id: 'key',
  name: 'Key',
  category: 'security',
  tags: ['password', 'unlock', 'access', 'login', 'secret'],
  layers: [{ part: 'key', shape: KEY, marks: KEY_HOLE, mw: 1.8, glint: 'M4.6 15C4.8 14 5.3 13.3 6 12.8' }],
  pivots: { key: [12, 11] },
  motion: [
    M.spin('key', -55, { stiffness: 110, damping: 11, hit: H.land(1, 0.3) }),
    M.pop('key', -0.12, { stiffness: 260, damping: 10 }),
  ],
  sound: { material: 'latch', pitch: 800, gain: 0.8 },
})

/* ---------- shield ---------- */
const SHIELD =
  'M11.3 2.7C11.8 2.5 12.2 2.5 12.7 2.7L19.4 5.3C20 5.5 20.4 6.1 20.4 6.7V11.5C20.4 16.2 17 20.1 12.5 21.4C12.2 21.5 11.8 21.5 11.5 21.4C7 20.1 3.6 16.2 3.6 11.5V6.7C3.6 6.1 4 5.5 4.6 5.3Z'

export const shield = /*#__PURE__*/ make({
  id: 'shield',
  name: 'Shield',
  category: 'security',
  tags: ['security', 'protect', 'safe', 'verified', 'privacy'],
  layers: [
    {
      part: 'shield',
      shape: SHIELD,
      line: scaleAbs(SHIELD, 0.9, 12, 12),
      marks: 'M8.7 12.1L11 14.4L15.4 9.9',
      mw: 1.8,
      glint: 'M6.2 10.6V8.4C6.2 7.9 6.5 7.5 7 7.3L9.2 6.5',
    },
  ],
  pivots: { shield: [12, 13] },
  motion: [
    M.pop('shield', 0.28, { stiffness: 340, damping: 10, hit: H.start }),
    M.swing('shield', 6, { stiffness: 200, damping: 8 }),
  ],
  sound: { material: 'tin', pitch: 700, gain: 0.7 },
})

/* ---------- flag ---------- */
const FLAG_CLOTH =
  'M6.2 4.6C8.6 3.1 10.6 3.3 12.6 4.3C14.6 5.3 16.6 5.5 18.9 4.5C19.5 4.2 20.2 4.6 20.2 5.3V12.6C20.2 13 20 13.3 19.6 13.5C17.2 14.6 14.7 14.4 12.6 13.4C10.5 12.4 8.5 12.2 6.2 13.5Z'

export const flag = /*#__PURE__*/ make({
  id: 'flag',
  name: 'Flag',
  category: 'interface',
  tags: ['report', 'mark', 'milestone', 'goal', 'country'],
  layers: [
    { lines: 'M5 21V3.4' },
    { part: 'cloth', shape: FLAG_CLOTH, glint: 'M8.4 6.6C9.6 6 10.8 6 12 6.5' },
  ],
  pivots: { cloth: [6, 8.5] },
  motion: [
    { part: 'cloth', prop: 'scaleX', from: -0.35, stiffness: 120, damping: 6 },
    M.swing('cloth', -8, { stiffness: 140, damping: 6, hit: H.ends(2, 0.35) }),
  ],
  sound: { material: 'paper', pitch: 520, gain: 0.8 },
})

/* ---------- bookmark ---------- */
const BOOKMARK =
  'M7.6 2.8H16.4C17.6 2.8 18.6 3.8 18.6 5V20C18.6 20.8 17.7 21.3 17 20.8L12.7 17.7C12.3 17.4 11.7 17.4 11.3 17.7L7 20.8C6.3 21.3 5.4 20.8 5.4 20V5C5.4 3.8 6.4 2.8 7.6 2.8Z'

export const bookmark = /*#__PURE__*/ make({
  id: 'bookmark',
  name: 'Bookmark',
  category: 'interface',
  tags: ['save', 'favorite', 'read later', 'mark'],
  layers: [
    {
      part: 'mark',
      shape: BOOKMARK,
      line: scaleAbs(BOOKMARK, 0.9, 12, 12),
      dots: sparkle(12, 9.4, 2.6),
      glint: 'M7.8 9.4V6.4C7.8 5.8 8.2 5.4 8.8 5.4',
    },
  ],
  pivots: { mark: [12, 21] },
  motion: [
    M.fromY('mark', -5, { stiffness: 220, damping: 12, hit: H.land(1, 0.3) }),
    M.stretchY('mark', 0.18, { stiffness: 300, damping: 9, delay: 0.06 }),
  ],
  sound: { material: 'thud', pitch: 520, gain: 0.8 },
})

/* ---------- tag ---------- */
const TAG_T = (d) => turn(d, -45, -1.6, -1.6)
const TAG = TAG_T(roundedPolygon([[12, 2.4], [18.6, 8.8], [18.6, 19.6], [5.4, 19.6], [5.4, 8.8]], 1.6))
const TAG_HOLE = rot([12, 8.4], -45).map((v) => n(v - 1.6))

export const tag = /*#__PURE__*/ make({
  id: 'tag',
  name: 'Tag',
  category: 'commerce',
  tags: ['price', 'label', 'sale', 'discount', 'category'],
  layers: [
    {
      part: 'tag',
      shape: TAG,
      line: scaleAbs(TAG, 0.92, 12, 12),
      marks: circle(TAG_HOLE[0], TAG_HOLE[1], 0.85) + TAG_T('M9 13.6H15M9 16.4H12.8'),
      mw: 1.7,
      glint: TAG_T('M7.6 13.4V10.2C7.6 9.7 7.8 9.3 8.2 8.9L9.4 7.8'),
    },
  ],
  pivots: { tag: TAG_HOLE },
  motion: [M.swing('tag', 20, { stiffness: 80, damping: 5, hit: H.ends(3, 0.3) })],
  sound: { material: 'wood', pitch: 950, gain: 0.7 },
})

/* ---------- gift ---------- */
const GIFT_BOX = roundRect(4.6, 12, 14.8, 9.4, 2)
const GIFT_LID = roundRect(3.2, 7, 17.6, 4.2, 1.5)
const GIFT_BOW = 'M12 7C10.8 4.6 8.3 3.6 7.6 5.1C7 6.5 9.5 7 12 7C14.5 7 17 6.5 16.4 5.1C15.7 3.6 13.2 4.6 12 7'

export const gift = /*#__PURE__*/ make({
  id: 'gift',
  name: 'Gift',
  category: 'commerce',
  tags: ['present', 'reward', 'surprise', 'birthday', 'bonus'],
  layers: [
    { part: 'box', shape: GIFT_BOX, marks: 'M12 12.4V21', mw: 1.8, glint: 'M6.8 17.4V15.2C6.8 14.7 7.1 14.3 7.6 14.2' },
    { part: 'lid', shape: GIFT_LID, marks: 'M12 7.4V10.8', mw: 1.8, lines: GIFT_BOW, w: 1.6 },
  ],
  pivots: { box: [12, 21.4], lid: [12, 11] },
  motion: [
    M.hop('lid', -4, { stiffness: 150, damping: 8, hit: H.start }),
    M.swing('lid', -10, { stiffness: 130, damping: 6 }),
    M.stretchY('box', -0.14, { stiffness: 300, damping: 9, hit: H.land(1, 0.3) }),
  ],
  sound: { material: 'pop', pitch: 620, gain: 0.8 },
})

/* ---------- cart ---------- */
const CART_BASKET = roundedPolygon([[6.2, 6.6], [21, 6.6], [19.5, 13.4], [7.5, 13.4]], 1.1)

export const cart = /*#__PURE__*/ make({
  id: 'cart',
  name: 'Cart',
  category: 'commerce',
  tags: ['shopping', 'checkout', 'buy', 'basket', 'store'],
  root: 'cart',
  layers: [
    { lines: 'M2.6 3.6H4.4C5 3.6 5.5 4 5.6 4.6L7.4 15.3C7.5 15.9 8 16.3 8.6 16.3H18.4' },
    { part: 'basket', shape: CART_BASKET, marks: 'M11.4 8.9V11.2M15.6 8.9V11.2', glint: 'M8.4 10.6L8.1 9.1' },
    { part: 'wheels', shape: circle(9.4, 19.6, 1.7) + circle(17, 19.6, 1.7), accent: true },
  ],
  pivots: { cart: [13, 19.6], basket: [13, 13.4], wheels: [13, 19.6] },
  motion: [
    M.fromX('cart', -5, { stiffness: 110, damping: 9, hit: H.land(2, 0.3) }),
    M.swing('cart', -7, { stiffness: 160, damping: 6, delay: 0.05 }),
    M.hop('basket', -1.4, { stiffness: 260, damping: 7, delay: 0.1 }),
  ],
  sound: { material: 'ratchet', pitch: 800, gain: 0.7 },
})

/* ---------- bag ---------- */
const BAG = roundedPolygon([[5.6, 8], [18.4, 8], [19.7, 21], [4.3, 21]], 1.8)

export const bag = /*#__PURE__*/ make({
  id: 'bag',
  name: 'Bag',
  category: 'commerce',
  tags: ['shopping', 'purchase', 'store', 'tote'],
  root: 'bag',
  layers: [
    { lines: 'M8.8 8.4V6.6C8.8 4.8 10.2 3.4 12 3.4C13.8 3.4 15.2 4.8 15.2 6.6V8.4' },
    { part: 'body', shape: BAG, line: scaleAbs(BAG, 0.92, 12, 14.5), dots: circle(8.8, 11.2, 0.95) + circle(15.2, 11.2, 0.95), glint: 'M6.9 16.4L7.2 12.6' },
  ],
  pivots: { bag: [12, 3.4], body: [12, 21] },
  motion: [
    M.hop('bag', -3, { stiffness: 140, damping: 8, hit: H.start }),
    M.swing('bag', 9, { stiffness: 110, damping: 6, delay: 0.04 }),
    M.stretchY('body', 0.12, { stiffness: 280, damping: 9, delay: 0.1 }),
  ],
  sound: { material: 'paper', pitch: 420, gain: 0.8 },
})

/* ---------- card ---------- */
const CARD = roundRect(2.5, 5, 19, 14, 2.4)

export const card = /*#__PURE__*/ make({
  id: 'card',
  name: 'Card',
  category: 'commerce',
  tags: ['credit card', 'payment', 'pay', 'bank', 'checkout'],
  layers: [
    {
      part: 'card',
      shape: CARD,
      line: roundRect(3.4, 5.9, 17.2, 12.2, 1.8),
      marks: 'M3.4 9.6H20.6M6.6 15H10.2',
      mw: 1.8,
      glint: 'M5 12.4C5 11.6 5.2 11 5.6 10.8',
    },
  ],
  pivots: { card: [12, 19] },
  motion: [
    M.fromX('card', -6, { stiffness: 170, damping: 11 }),
    M.spin('card', -16, { stiffness: 170, damping: 8, hit: H.land(1, 0.3) }),
  ],
  sound: { material: 'blip', pitch: 1300, gain: 0.6 },
})

/* ---------- wallet ---------- */
const WALLET = roundRect(3, 5.6, 17.6, 14.8, 2.8)

export const wallet = /*#__PURE__*/ make({
  id: 'wallet',
  name: 'Wallet',
  category: 'commerce',
  tags: ['money', 'payment', 'balance', 'funds', 'cash'],
  layers: [
    {
      part: 'wallet',
      shape: WALLET,
      line: roundRect(3.9, 6.5, 15.8, 13, 2.2),
      marks: 'M20.4 10.3H16.2C15 10.3 14.1 11.2 14.1 12.4V13.6C14.1 14.8 15 15.7 16.2 15.7H20.4M3.8 8.9H9.4',
      dots: circle(16.7, 13, 0.95),
      glint: 'M5.6 14.2V12.2',
    },
  ],
  pivots: { wallet: [12, 20.4] },
  motion: [
    M.stretchX('wallet', 0.16, { stiffness: 240, damping: 8 }),
    M.stretchY('wallet', -0.16, { stiffness: 240, damping: 8, hit: H.start }),
    M.swing('wallet', 5, { stiffness: 160, damping: 7, delay: 0.06 }),
  ],
  sound: { material: 'click', pitch: 650, gain: 0.8 },
})

/* ---------- coin ---------- */
export const coin = /*#__PURE__*/ make({
  id: 'coin',
  name: 'Coin',
  category: 'commerce',
  tags: ['money', 'currency', 'credits', 'token', 'reward'],
  layers: [
    {
      part: 'coin',
      shape: circle(12, 12, 9.2),
      line: circle(12, 12, 8.3),
      marks: circle(12, 12, 6.2),
      mw: 1.5,
      dots: sparkle(12, 12, 3.3),
      glint: 'M5.6 10.6C6.1 8.4 7.6 6.6 9.6 5.8',
    },
  ],
  motion: [
    { part: 'coin', prop: 'scaleX', from: -1.6, stiffness: 100, damping: 10, hit: H.land(2, 0.3) },
    M.hop('coin', -3, { stiffness: 150, damping: 8 }),
  ],
  sound: { material: 'metal', pitch: 1400, gain: 0.6 },
})

/* ---------- bar chart ---------- */
const BAR_X = [4, 10, 16]
const BAR_TOP = [12.6, 7.6, 3.4]

export const barChart = /*#__PURE__*/ make({
  id: 'barChart',
  name: 'Bar Chart',
  category: 'data',
  tags: ['chart', 'graph', 'analytics', 'stats', 'report'],
  layers: BAR_X.map((x, i) => ({
    part: `bar${i + 1}`,
    shape: roundRect(x, BAR_TOP[i], 4, 20.6 - BAR_TOP[i], 1.5),
    glint: i === 2 ? 'M17.4 9V5.8' : i === 1 ? 'M11.4 12.6V9.6' : 'M5.4 15.6V14',
  })),
  pivots: { bar1: [6, 20.6], bar2: [12, 20.6], bar3: [18, 20.6] },
  motion: [0, 1, 2].map((i) =>
    M.stretchY(`bar${i + 1}`, -1, { stiffness: 220, damping: 11, delay: i * 0.09, hit: H.at({ pitch: 1 + i * 0.25 }) })
  ),
  sound: { material: 'blip', pitch: 700, gain: 0.6 },
})

/* ---------- pie chart ---------- */
const PIE = 'M11 13V4.8A8.2 8.2 0 1 0 19.2 13Z'
const SLICE = 'M13 11V2.8A8.2 8.2 0 0 1 21.2 11Z'

export const pieChart = /*#__PURE__*/ make({
  id: 'pieChart',
  name: 'Pie Chart',
  category: 'data',
  tags: ['chart', 'graph', 'analytics', 'share', 'report'],
  layers: [
    { part: 'pie', shape: PIE, glint: 'M4.6 12C4.8 9.6 6 7.6 7.8 6.4' },
    { part: 'slice', shape: SLICE, accent: true },
  ],
  pivots: { pie: [11, 13], slice: [13, 11] },
  motion: [
    M.fromX('slice', -2.2, { stiffness: 260, damping: 8 }),
    M.fromY('slice', 2.2, { stiffness: 260, damping: 8 }),
    M.pop('slice', -0.3, { stiffness: 280, damping: 9, hit: H.start }),
    M.swing('pie', -8, { stiffness: 140, damping: 7, delay: 0.04 }),
  ],
  sound: { material: 'pop', pitch: 820, gain: 0.7 },
})

/* ---------- trending ---------- */
export const trending = /*#__PURE__*/ make({
  id: 'trending',
  name: 'Trending',
  category: 'data',
  tags: ['growth', 'increase', 'rise', 'up', 'stock'],
  root: 'trend',
  layers: [
    { part: 'line', lines: 'M3 17.6L8.6 12L12.6 16L18 10.6', w: 2 },
    { part: 'head', shape: roundedPolygon([[21.2, 5.4], [21.2, 13], [13.6, 5.4]], 1.4), glint: 'M16.4 6.9H18.6' },
  ],
  pivots: { trend: [3, 17.6], line: [3, 17.6], head: [19, 8] },
  motion: [
    M.pop('trend', -0.4, { stiffness: 180, damping: 11 }),
    M.fromX('head', -2, { stiffness: 220, damping: 8, delay: 0.05 }),
    M.fromY('head', 2, { stiffness: 220, damping: 8, delay: 0.05, hit: H.land(1, 0.3) }),
  ],
  sound: { material: 'pluck', pitch: 880, gain: 0.7 },
})

/* ---------- folder ---------- */
const FOLDER_BACK =
  'M2.5 6.5C2.5 5.4 3.4 4.5 4.5 4.5H9.2C9.8 4.5 10.3 4.7 10.7 5.2L12 6.6H19.5C20.6 6.6 21.5 7.5 21.5 8.6V18C21.5 19.1 20.6 20 19.5 20H4.5C3.4 20 2.5 19.1 2.5 18Z'
const FOLDER_FRONT =
  'M2.5 11.5C2.5 10.9 3 10.5 3.6 10.5H20.4C21 10.5 21.5 10.9 21.5 11.5V18C21.5 19.1 20.6 20 19.5 20H4.5C3.4 20 2.5 19.1 2.5 18Z'

export const folder = /*#__PURE__*/ make({
  id: 'folder',
  name: 'Folder',
  category: 'files',
  tags: ['directory', 'files', 'open', 'archive', 'project'],
  layers: [
    { part: 'back', shape: FOLDER_BACK, line: scaleAbs(FOLDER_BACK, 0.9, 12, 12.25), marks: 'M3.6 10.68H20.4', mw: 2, glint: 'M4.6 7.6C4.6 7.1 4.9 6.8 5.4 6.8' },
    { part: 'front', shape: FOLDER_FRONT, line: scaleAbs(FOLDER_FRONT, 0.9, 12, 12.25), glint: 'M5 15.8V13.4C5 12.9 5.3 12.6 5.8 12.6' },
  ],
  pivots: { back: [12, 20], front: [12, 20] },
  motion: [
    M.stretchY('front', -0.32, { stiffness: 130, damping: 7, hit: H.start }),
    { part: 'front', prop: 'scaleX', from: 0.06, stiffness: 160, damping: 8 },
    M.hop('back', -1, { stiffness: 200, damping: 8, delay: 0.05 }),
  ],
  sound: { material: 'wood', pitch: 520, gain: 0.8 },
})

/* ---------- file ---------- */
const FILE =
  'M6.6 2.5H13.4C13.9 2.5 14.4 2.7 14.8 3.1L19.4 7.7C19.8 8.1 20 8.6 20 9.1V19.4C20 20.6 19 21.5 17.9 21.5H6.6C5.4 21.5 4.5 20.6 4.5 19.4V4.6C4.5 3.4 5.4 2.5 6.6 2.5Z'

export const file = /*#__PURE__*/ make({
  id: 'file',
  name: 'File',
  category: 'files',
  tags: ['document', 'page', 'paper', 'new'],
  layers: [
    {
      part: 'file',
      shape: FILE,
      line: scaleAbs(FILE, 0.9, 12.25, 12),
      marks: 'M13.6 3V7.4C13.6 8.1 14.2 8.7 14.9 8.7H19.4M8.4 13.4H15.8M8.4 16.9H13.2',
      glint: 'M7 9.6V5.6C7 5.2 7.2 5 7.6 5',
    },
  ],
  pivots: { file: [12, 21.5] },
  motion: [
    M.fromY('file', -3.5, { stiffness: 200, damping: 11, hit: H.land(1, 0.3) }),
    M.swing('file', 8, { stiffness: 150, damping: 6 }),
  ],
  sound: { material: 'paper', pitch: 700, gain: 0.8 },
})

/* ---------- note ---------- */
const NOTE = 'M5.6 3.5H18.4C19.6 3.5 20.5 4.4 20.5 5.6V13.9C20.5 14.4 20.3 14.9 19.9 15.3L15.3 19.9C14.9 20.3 14.4 20.5 13.9 20.5H5.6C4.4 20.5 3.5 19.6 3.5 18.4V5.6C3.5 4.4 4.4 3.5 5.6 3.5Z'

export const note = /*#__PURE__*/ make({
  id: 'note',
  name: 'Note',
  category: 'files',
  tags: ['sticky', 'memo', 'reminder', 'post-it', 'text'],
  layers: [
    {
      part: 'note',
      shape: NOTE,
      line: scaleAbs(NOTE, 0.9, 12, 12),
      marks: 'M20 14.6H16.4C15.5 14.6 14.6 15.5 14.6 16.4V20M7.4 8.4H16.6M7.4 11.8H12.8',
      glint: 'M5.8 14.2V6.6C5.8 6.2 6 6 6.4 6',
    },
  ],
  pivots: { note: [12, 3.5] },
  motion: [
    M.swing('note', 12, { stiffness: 90, damping: 5, hit: H.ends(2, 0.35) }),
    M.stretchY('note', 0.1, { stiffness: 260, damping: 8 }),
  ],
  sound: { material: 'paper', pitch: 1000, gain: 0.7 },
})

/* ---------- clipboard ---------- */
const BOARD =
  'M6.7 4.5H7.6V6.6C7.6 7.15 8.05 7.6 8.6 7.6H15.4C15.95 7.6 16.4 7.15 16.4 6.6V4.5H17.3C18.5 4.5 19.5 5.5 19.5 6.7V19.3C19.5 20.5 18.5 21.5 17.3 21.5H6.7C5.5 21.5 4.5 20.5 4.5 19.3V6.7C4.5 5.5 5.5 4.5 6.7 4.5Z'

export const clipboard = /*#__PURE__*/ make({
  id: 'clipboard',
  name: 'Clipboard',
  category: 'files',
  tags: ['paste', 'tasks', 'checklist', 'copy', 'report'],
  layers: [
    { part: 'board', shape: BOARD, marks: 'M8.4 11.6H15.6M8.4 15H15.6M8.4 18.4H12.4', glint: 'M6.8 14.6V7.6C6.8 7.2 7 6.9 7.3 6.8' },
    { part: 'clip', shape: roundRect(8.6, 2.4, 6.8, 4.3, 1.3), accent: true },
  ],
  pivots: { board: [12, 21.5], clip: [12, 4.5] },
  motion: [
    M.fromY('clip', -2.6, { stiffness: 300, damping: 12, hit: H.land(1, 0.3) }),
    M.stretchY('board', -0.08, { stiffness: 280, damping: 9, delay: 0.05 }),
  ],
  sound: { material: 'latch', pitch: 1000, gain: 0.7 },
})

/* ---------- copy ---------- */
export const copy = /*#__PURE__*/ make({
  id: 'copy',
  name: 'Copy',
  category: 'files',
  tags: ['duplicate', 'clone', 'clipboard', 'paste'],
  layers: [
    { part: 'back', lines: 'M6.4 15.8H5.4C4.1 15.8 3 14.7 3 13.4V5.4C3 4.1 4.1 3 5.4 3H13.4C14.7 3 15.8 4.1 15.8 5.4V6.4' },
    { part: 'front', shape: roundRect(8.5, 8.5, 12.6, 12.6, 2.4), line: roundRect(8.9, 8.9, 11.8, 11.8, 2.2), glint: 'M10.8 14.6V12C10.8 11.4 11.2 11 11.8 11' },
  ],
  pivots: { back: [9, 9], front: [14.8, 14.8] },
  motion: [
    M.fromX('back', 4.5, { stiffness: 150, damping: 11 }),
    M.fromY('back', 4.5, { stiffness: 150, damping: 11, hit: H.land(1, 0.3) }),
    M.pop('front', -0.12, { stiffness: 300, damping: 9, hit: H.at({ pitch: 1.2, gain: 0.6 }) }),
  ],
  sound: { material: 'paper', pitch: 1150, gain: 0.7 },
})

/* ---------- pencil ---------- */
const PENCIL_BODY = turn('M4.9 10.63L8.4 9.4H20.4C21.6 9.4 22.6 10.4 22.6 11.6V12.4C22.6 13.6 21.6 14.6 20.4 14.6H8.4L4.9 13.37Z', -45, -0.85, 0.85)
const PENCIL_TIP = turn('M4.2 10.88V13.12L1.6 12.2C1.4 12.1 1.4 11.9 1.6 11.8Z', -45, -0.85, 0.85)
const PENCIL_BAND = turn('M18.6 9.9V14.1', -45, -0.85, 0.85)

export const pencil = /*#__PURE__*/ make({
  id: 'pencil',
  name: 'Pencil',
  category: 'editing',
  tags: ['edit', 'write', 'draw', 'compose', 'rename'],
  root: 'pencil',
  layers: [
    { part: 'tip', shape: PENCIL_TIP, accent: true },
    { part: 'body', shape: PENCIL_BODY, marks: PENCIL_BAND, glint: turn('M10 10.6H14.6', -45, -0.85, 0.85) },
  ],
  pivots: { pencil: [3.6, 20.4] },
  motion: [
    M.nudge('pencil', 2.2, { stiffness: 520, damping: 5, hit: H.ends(3, 0.35) }),
    M.swing('pencil', 6, { stiffness: 300, damping: 6 }),
  ],
  sound: { material: 'paper', pitch: 1500, gain: 0.6 },
})

/* ---------- brush ---------- */
const BRUSH_T = (d) => turn(d, -45, 0.4, -1.4)
const BRUSH_BODY = BRUSH_T(
  roundedPolygon([[8.2, 9.2], [11.8, 9.2], [13.4, 10.4], [22.4, 10.7], [22.4, 13.3], [13.4, 13.6], [11.8, 14.8], [8.2, 14.8]], 0.8)
)
const BRUSH_HEAD = BRUSH_T('M7.5 9.2V14.8H4.4C2.6 14.8 1.3 13.8 1 12.1C0.8 10.6 2.2 9.2 4 9.2Z')

export const brush = /*#__PURE__*/ make({
  id: 'brush',
  name: 'Brush',
  category: 'editing',
  tags: ['paint', 'art', 'design', 'color', 'style'],
  root: 'brush',
  layers: [
    { part: 'stroke', lines: 'M13.4 20.6C15.4 19.4 17.8 19.3 20.4 20.2', hidden: true },
    { part: 'head', shape: BRUSH_HEAD, accent: true },
    { part: 'handle', shape: BRUSH_BODY, marks: BRUSH_T('M11.8 9.8V14.2'), glint: BRUSH_T('M14.6 11.3H19.4') },
  ],
  pivots: { brush: [18.6, 5.4], head: [7, 17.4], stroke: [17, 20] },
  motion: [
    M.swing('brush', -16, { stiffness: 90, damping: 6, hit: H.ends(2, 0.35) }),
    M.flash('stroke', { delay: 0.06 }),
    M.stretchX('stroke', -0.8, { delay: 0.06, stiffness: 140, damping: 12 }),
  ],
  sound: { material: 'air', pitch: 720, gain: 0.7 },
})

export const setC = [
  eye, key, shield, flag, bookmark, tag, gift, cart, bag, card, wallet,
  coin, barChart, pieChart, trending, folder, file, note, clipboard, copy, pencil, brush,
]
