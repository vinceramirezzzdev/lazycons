/* Set H: files, office, writing, code and data. Built with the icon factory (see _make.js). */
import { make, M, H } from './_make.js'
import { circle, ellipse, roundRect, roundedPolygon, scaleAbs } from './_kit.js'

const n = (v) => +v.toFixed(2)
/** Rotates a point about (cx, cy); positive degrees turn clockwise on screen. */
const rot = ([x, y], deg, cx = 12, cy = 12) => {
  const a = (deg * Math.PI) / 180
  return [n(cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a)), n(cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a))]
}
/**
 * Rotates an absolute path (M L H V C Q Z) about the grid centre, then moves it.
 * Used to draw a tool level and tilt it onto the diagonal.
 */
const turn = (d, deg, dx = 0, dy = 0) => {
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+/g)
  const P = (x, y) => {
    const [a, b] = rot([x, y], deg)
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
    } else throw new Error(`turn: unsupported command ${cmd}`)
  }
  return out
}

/* ---------- the document every file icon is cut from ---------- */
const DOC =
  'M6.6 2.5H13.4C13.9 2.5 14.4 2.7 14.8 3.1L19.4 7.7C19.8 8.1 20 8.6 20 9.1V19.4C20 20.6 19 21.5 17.9 21.5H6.6C5.4 21.5 4.5 20.6 4.5 19.4V4.6C4.5 3.4 5.4 2.5 6.6 2.5Z'
const DOC_LINE = scaleAbs(DOC, 0.9, 12.25, 12)
const FOLD = 'M13.6 3V7.4C13.6 8.1 14.2 8.7 14.9 8.7H19.4'
const DOC_GLINT = 'M6.5 9.4V5.4C6.5 5 6.7 4.8 7.1 4.8'
/** A document layer with its folded corner plus the given detail. */
const doc = (marks, extra = {}) => ({ part: 'doc', shape: DOC, line: DOC_LINE, marks: FOLD + marks, glint: DOC_GLINT, ...extra })

/* ---------- file text ---------- */
export const fileText = /*#__PURE__*/ make({
  id: 'fileText',
  name: 'File Text',
  category: 'files',
  tags: ['document', 'text', 'page', 'article', 'txt'],
  layers: [doc('M7.8 7.2H10.8M7.8 10.8H16.4M7.8 14H16.4M7.8 17.2H12.6')],
  pivots: { doc: [12, 21.5] },
  motion: [
    M.hop('doc', -2.6, { stiffness: 170, damping: 9, hit: H.land(1, 0.3) }),
    { part: 'doc', prop: 'scaleX', kick: -0.12, stiffness: 240, damping: 6 },
  ],
  sound: { material: 'paper', pitch: 760, gain: 0.8 },
})

/* ---------- file code ---------- */
export const fileCode = /*#__PURE__*/ make({
  id: 'fileCode',
  name: 'File Code',
  category: 'files',
  tags: ['source', 'script', 'program', 'html', 'developer'],
  layers: [doc('M9.8 11.2L7.6 13.6L9.8 16M14.2 11.2L16.4 13.6L14.2 16', { mw: 1.6 })],
  pivots: { doc: [12, 21.5] },
  motion: [
    M.pop('doc', -0.14, { stiffness: 300, damping: 10 }),
    M.nudge('doc', 1.1, { stiffness: 720, damping: 8, hit: H.ends(3, 0.3) }),
  ],
  sound: { material: 'click', pitch: 900, gain: 0.7 },
})

/* ---------- file zip ---------- */
const ZIP_TEETH = [4.8, 6.8, 8.8, 10.8].map((y, i) => (i % 2 ? `M9.9 ${y}H10.9` : `M8.5 ${y}H9.5`)).join('')

export const fileZip = /*#__PURE__*/ make({
  id: 'fileZip',
  name: 'File Zip',
  category: 'files',
  tags: ['archive', 'compress', 'zip', 'package', 'download'],
  layers: [doc(ZIP_TEETH + roundRect(8.3, 12.8, 2.8, 4.2, 1.1), { mw: 1.4 })],
  pivots: { doc: [12, 21.5] },
  motion: [
    M.stretchY('doc', -0.16, { stiffness: 260, damping: 9 }),
    { part: 'doc', prop: 'y', kick: -0.8, stiffness: 900, damping: 9, hit: H.ends(4, 0.3) },
  ],
  sound: { material: 'ratchet', pitch: 900, gain: 0.7 },
})

/* ---------- file audio ---------- */
export const fileAudio = /*#__PURE__*/ make({
  id: 'fileAudio',
  name: 'File Audio',
  category: 'files',
  tags: ['music', 'sound', 'mp3', 'song', 'podcast'],
  layers: [doc('M11.3 16.2V10.2L14.6 11.4', { mw: 1.6, dots: circle(9.5, 16.2, 1.9) })],
  pivots: { doc: [12, 21.5] },
  motion: [
    M.hop('doc', -1.8, { stiffness: 260, damping: 5, hit: H.ends(3, 0.35) }),
    M.swing('doc', 5, { stiffness: 200, damping: 6 }),
  ],
  sound: { material: 'pluck', pitch: 660, gain: 0.7 },
})

/* ---------- file video ---------- */
export const fileVideo = /*#__PURE__*/ make({
  id: 'fileVideo',
  name: 'File Video',
  category: 'files',
  tags: ['movie', 'film', 'clip', 'mp4', 'media'],
  layers: [doc('', { dots: roundedPolygon([[9, 10.6], [9, 17], [14.6, 13.8]], 0.9) })],
  pivots: { doc: [12, 14] },
  motion: [
    M.pop('doc', -0.18, { stiffness: 280, damping: 9, hit: H.start }),
    M.stretchX('doc', 0.08, { stiffness: 300, damping: 8, delay: 0.14, hit: H.at({ pitch: 1.5, gain: 0.6 }) }),
  ],
  sound: { material: 'blip', pitch: 820, gain: 0.6 },
})

/* ---------- files (a stack) ---------- */
const FRONT_DOC =
  'M10 5.5H15.2C15.7 5.5 16.2 5.7 16.6 6.1L19.9 9.4C20.3 9.8 20.5 10.3 20.5 10.8V19.5C20.5 20.6 19.6 21.5 18.5 21.5H10C8.9 21.5 8 20.6 8 19.5V7.5C8 6.4 8.9 5.5 10 5.5Z'

export const files = /*#__PURE__*/ make({
  id: 'files',
  name: 'Files',
  category: 'files',
  tags: ['documents', 'pages', 'stack', 'copies', 'multiple'],
  layers: [
    { part: 'back', lines: 'M5 17.4V5C5 3.6 6.1 2.5 7.5 2.5H14.2' },
    {
      part: 'front',
      shape: FRONT_DOC,
      line: scaleAbs(FRONT_DOC, 0.9, 14.25, 13.5),
      marks: 'M15.4 6V9.2C15.4 9.9 16 10.5 16.7 10.5H20M10.6 14.2H15.8M10.6 17.4H14',
      glint: 'M10 12.4V8.4C10 8 10.2 7.8 10.6 7.8',
    },
  ],
  pivots: { back: [5, 17.4], front: [14.2, 21.5] },
  motion: [
    M.fromX('back', 3, { stiffness: 170, damping: 11 }),
    M.fromY('back', 3, { stiffness: 170, damping: 11, hit: H.land(1, 0.3) }),
    M.pop('front', -0.1, { stiffness: 300, damping: 9, hit: H.at({ pitch: 1.25, gain: 0.6 }) }),
  ],
  sound: { material: 'paper', pitch: 1000, gain: 0.7 },
})

/* ---------- folder open ---------- */
const OPEN_BACK = roundedPolygon([[2.5, 4.5], [9.2, 4.5], [11, 6.6], [19.5, 6.6], [19.5, 9.9], [5.9, 9.9], [2.5, 17.8]], 1.4)
const OPEN_FRONT = roundedPolygon([[6.8, 11], [21.8, 11], [18.8, 20.2], [2.5, 20.2]], 1.4)

export const folderOpen = /*#__PURE__*/ make({
  id: 'folderOpen',
  name: 'Folder Open',
  category: 'files',
  tags: ['directory', 'open', 'browse', 'project', 'explore'],
  layers: [
    {
      part: 'back',
      shape: OPEN_BACK,
      line: 'M3.4 16.2V6.6C3.4 5.9 3.8 5.4 4.5 5.4H8.8L10.6 7.5H17.6C18.2 7.5 18.6 7.9 18.6 8.5V10',
      glint: 'M4.4 9.4V7.4C4.4 7 4.6 6.7 5 6.7',
    },
    { part: 'front', shape: OPEN_FRONT, line: scaleAbs(OPEN_FRONT, 0.9, 12.2, 15.6), glint: 'M6 17.2L7.4 13.6C7.6 13.1 8 12.8 8.5 12.8' },
  ],
  pivots: { back: [12, 18], front: [11, 20.2] },
  motion: [
    M.stretchY('front', -0.4, { stiffness: 140, damping: 7, hit: H.start }),
    { part: 'front', prop: 'x', from: -1.6, stiffness: 140, damping: 8 },
    M.hop('back', -1.2, { stiffness: 200, damping: 8, delay: 0.06, hit: H.land(1, 0.3) }),
  ],
  sound: { material: 'wood', pitch: 600, gain: 0.8 },
})

/* ---------- book ---------- */
const BOOK = roundRect(4.5, 2.5, 15, 19, 2.4)

export const book = /*#__PURE__*/ make({
  id: 'book',
  name: 'Book',
  category: 'files',
  tags: ['read', 'library', 'guide', 'manual', 'docs'],
  layers: [
    {
      part: 'book',
      shape: BOOK,
      line: roundRect(5.4, 3.4, 13.2, 17.2, 1.8),
      marks: 'M19.2 17H7.6C6.5 17 5.6 17.9 5.6 19M8.2 3V16.6M10.8 7.2H16',
      glint: 'M6.4 11V6.4C6.4 5.9 6.6 5.5 7 5.3',
    },
  ],
  pivots: { book: [4.5, 21.5] },
  motion: [
    { part: 'book', prop: 'scaleX', from: -0.55, stiffness: 160, damping: 9, hit: H.land(1, 0.35) },
    M.swing('book', -5, { stiffness: 180, damping: 7, delay: 0.05 }),
  ],
  sound: { material: 'thud', pitch: 420, gain: 0.8 },
})

/* ---------- book open ---------- */
const PAGE_L = 'M11.2 6.4C9.2 5 6.6 4.5 3.7 4.6C3 4.6 2.5 5.1 2.5 5.8V17.4C2.5 18.1 3 18.6 3.7 18.6C6.6 18.6 9.2 19.1 11.2 20.4Z'
const PAGE_R = 'M12.8 6.4C14.8 5 17.4 4.5 20.3 4.6C21 4.6 21.5 5.1 21.5 5.8V17.4C21.5 18.1 21 18.6 20.3 18.6C17.4 18.6 14.8 19.1 12.8 20.4Z'

export const bookOpen = /*#__PURE__*/ make({
  id: 'bookOpen',
  name: 'Book Open',
  category: 'files',
  tags: ['read', 'reading', 'pages', 'docs', 'learn'],
  layers: [
    {
      part: 'left',
      shape: PAGE_L,
      line: scaleAbs(PAGE_L, 0.88, 7, 12.5),
      marks: 'M5 8.4C6.6 8.4 7.9 8.7 9 9.2M5 11.6C6.6 11.6 7.9 11.9 9 12.4',
      glint: 'M4.4 15.4V7.6',
    },
    { part: 'right', shape: PAGE_R, line: scaleAbs(PAGE_R, 0.88, 17, 12.5), marks: 'M19 8.4C17.4 8.4 16.1 8.7 15 9.2M19 11.6C17.4 11.6 16.1 11.9 15 12.4' },
  ],
  pivots: { left: [12, 20], right: [12, 12] },
  motion: [
    { part: 'right', prop: 'scaleX', from: -1.9, stiffness: 110, damping: 11, hit: H.land(1, 0.35) },
    M.stretchY('left', -0.06, { stiffness: 260, damping: 9, delay: 0.12 }),
  ],
  sound: { material: 'paper', pitch: 640, gain: 0.8 },
})

/* ---------- notebook ---------- */
export const notebook = /*#__PURE__*/ make({
  id: 'notebook',
  name: 'Notebook',
  category: 'files',
  tags: ['journal', 'notes', 'diary', 'spiral', 'write'],
  layers: [
    { part: 'rings', lines: 'M3.8 6.4H8.6M3.8 10.4H8.6M3.8 14.4H8.6M3.8 18.4H8.6', w: 1.7 },
    {
      part: 'cover',
      shape: roundRect(6.4, 2.5, 13.1, 19, 2.2),
      marks: 'M10.6 7.4H16M10.6 10.8H16M6.4 6.4H8.6M6.4 10.4H8.6M6.4 14.4H8.6M6.4 18.4H8.6',
      glint: 'M16.8 4.4H17.6',
    },
  ],
  pivots: { cover: [6.4, 12], rings: [6.2, 12] },
  motion: [
    M.stretchX('cover', -0.22, { stiffness: 200, damping: 5, hit: H.ends(2, 0.35) }),
    M.hop('rings', -0.8, { stiffness: 300, damping: 8, delay: 0.04 }),
  ],
  sound: { material: 'paper', pitch: 1150, gain: 0.7 },
})

/* ---------- newspaper ---------- */
export const newspaper = /*#__PURE__*/ make({
  id: 'newspaper',
  name: 'Newspaper',
  category: 'files',
  tags: ['news', 'article', 'press', 'blog', 'feed'],
  root: 'paper',
  layers: [
    { lines: 'M5.4 7.4H4.4C3.4 7.4 2.6 8.2 2.6 9.2V18.4C2.6 19.6 3.6 20.5 4.8 20.5' },
    {
      part: 'sheet',
      shape: roundRect(5.4, 3.5, 16.1, 17, 2.2),
      line: roundRect(6.3, 4.4, 14.3, 15.2, 1.7),
      marks: 'M15.6 7.6H18.4M15.6 10.4H18.4M8.6 13.8H18.4M8.6 17H14.6',
      dots: roundRect(8.3, 6.5, 5, 4.6, 1),
      glint: 'M7.2 12.6V7.2',
    },
  ],
  pivots: { paper: [12, 20.5] },
  motion: [
    M.fromX('paper', -5, { stiffness: 150, damping: 11 }),
    M.spin('paper', -22, { stiffness: 150, damping: 9, hit: H.land(1, 0.3) }),
    M.hop('paper', -1.2, { stiffness: 220, damping: 8, delay: 0.08 }),
  ],
  sound: { material: 'paper', pitch: 480, gain: 0.85 },
})

/* ---------- scroll ---------- */
const SCROLL_SHEET = 10.4

export const scroll = /*#__PURE__*/ make({
  id: 'scroll',
  name: 'Scroll',
  category: 'files',
  tags: ['parchment', 'document', 'history', 'license', 'decree'],
  layers: [
    {
      part: 'sheet',
      shape: roundRect(5.6, 6.9, 12.8, SCROLL_SHEET, 0.8),
      marks: 'M8.4 10H15.6M8.4 13H13.4',
      glint: 'M7 15.6V9',
    },
    { part: 'top', shape: roundRect(3.6, 2.5, 16.8, 3.8, 1.9), glint: 'M5.6 3.8H8.4' },
    { part: 'bottom', shape: roundRect(3.6, 17.9, 16.8, 3.8, 1.9) },
  ],
  pivots: { sheet: [12, 6.9], top: [12, 4.4] },
  motion: [
    M.stretchY('sheet', -0.95, { stiffness: 120, damping: 11 }),
    M.fromY('bottom', n(-0.95 * SCROLL_SHEET), { stiffness: 120, damping: 11, hit: H.land(1, 0.3) }),
    M.swing('top', 4, { stiffness: 200, damping: 7, hit: H.start }),
  ],
  sound: { material: 'wood', pitch: 560, gain: 0.75 },
})

/* ---------- receipt ---------- */
const RECEIPT = roundedPolygon(
  [[5, 2.5], [19, 2.5], [19, 21.2], [16.7, 19.7], [14.3, 21.2], [12, 19.7], [9.7, 21.2], [7.3, 19.7], [5, 21.2]],
  0.8
)

export const receipt = /*#__PURE__*/ make({
  id: 'receipt',
  name: 'Receipt',
  category: 'commerce',
  tags: ['bill', 'invoice', 'purchase', 'order', 'payment'],
  layers: [
    {
      part: 'slip',
      shape: RECEIPT,
      line: scaleAbs(RECEIPT, 0.9, 12, 11.8),
      marks: 'M8.2 6.8H15.8M8.2 10H13.4M8.2 13.2H15.8',
      glint: 'M6.8 15.6V5.4',
    },
  ],
  pivots: { slip: [12, 2.5] },
  motion: [
    M.stretchY('slip', -0.45, { stiffness: 110, damping: 12 }),
    { part: 'slip', prop: 'y', kick: 0.5, stiffness: 1100, damping: 9, hit: H.ends(5, 0.3) },
  ],
  sound: { material: 'click', pitch: 1300, gain: 0.6 },
})

/* ---------- stamp ---------- */
const STAMP =
  'M5.6 12.6H9.3L10.45 8.4A3.2 3.2 0 1 1 13.55 8.4L14.7 12.6H18.4A1.6 1.6 0 0 1 20 14.2V15.6A1.6 1.6 0 0 1 18.4 17.2H5.6A1.6 1.6 0 0 1 4 15.6V14.2A1.6 1.6 0 0 1 5.6 12.6Z'

export const stamp = /*#__PURE__*/ make({
  id: 'stamp',
  name: 'Stamp',
  category: 'files',
  tags: ['approve', 'seal', 'official', 'certify', 'mark'],
  layers: [
    { part: 'ink', lines: 'M5.4 20.6H18.6', w: 1.8, hidden: true },
    { part: 'stamp', shape: STAMP, marks: 'M4.6 15.2H19.4', mw: 1.2, glint: 'M10.4 5.2C10.7 4.6 11.2 4.2 11.8 4' },
  ],
  pivots: { stamp: [12, 17.2], ink: [12, 20.6] },
  motion: [
    M.fromY('stamp', -4.5, { stiffness: 320, damping: 16, hit: H.land(1, 0.4) }),
    { part: 'stamp', prop: 'scaleY', kick: -0.14, stiffness: 400, damping: 14, delay: 0.09 },
    M.appear('ink', { delay: 0.1 }),
    M.stretchX('ink', -0.5, { delay: 0.1, stiffness: 300, damping: 14 }),
  ],
  sound: { material: 'thud', pitch: 340, gain: 0.9 },
})

/* ---------- mail open ---------- */
export const mailOpen = /*#__PURE__*/ make({
  id: 'mailOpen',
  name: 'Mail Open',
  category: 'communication',
  tags: ['email', 'read', 'opened', 'letter', 'inbox'],
  layers: [
    { part: 'flap', shape: roundedPolygon([[2.6, 9], [12, 3], [21.4, 9]], 1.4), line: roundedPolygon([[3.6, 8.6], [12, 3.9], [20.4, 8.6]], 1), glint: 'M7.4 6.9L9.6 5.6' },
    {
      part: 'env',
      shape: roundRect(2.5, 9.8, 19, 10.7, 2.6),
      line: roundRect(3.4, 10.7, 17.2, 8.9, 2),
      marks: 'M3.6 11.6L10.9 16.1C11.6 16.5 12.4 16.5 13.1 16.1L20.4 11.6',
      mw: 1.6,
      glint: 'M4.4 17.6V15.4',
    },
  ],
  pivots: { flap: [12, 9.4], env: [12, 20.5] },
  motion: [
    M.stretchY('flap', -2, { stiffness: 140, damping: 10, hit: H.land(1, 0.35) }),
    M.hop('env', -1.2, { stiffness: 220, damping: 8 }),
  ],
  sound: { material: 'paper', pitch: 900, gain: 0.8 },
})

/* ---------- calculator ---------- */
const KEY_X = [9.1, 12, 14.9]
const KEY_Y = [12.2, 15, 17.8]
const key = (x, y) => `M${x} ${y}h0`
const CALC_KEYS = KEY_Y.flatMap((y) => KEY_X.map((x) => [x, y])).filter(([x, y]) => !(x === 12 && y === 12.2) && !(x === 9.1 && y === 15) && !(x === 14.9 && y === 17.8))

export const calculator = /*#__PURE__*/ make({
  id: 'calculator',
  name: 'Calculator',
  category: 'office',
  tags: ['math', 'calculate', 'finance', 'numbers', 'accounting'],
  layers: [
    {
      part: 'case',
      shape: roundRect(4.5, 2.5, 15, 19, 2.8) + roundRect(6.6, 4.6, 10.8, 14.8, 1.4),
      rule: 'evenodd',
      line: roundRect(5.4, 3.4, 13.2, 17.2, 2.2),
      glint: 'M5.5 10V5.6C5.5 4.8 5.9 4.1 6.6 3.8',
    },
    { part: 'display', shape: roundRect(8.2, 6.3, 7.6, 2.8, 0.8), line: 'M8.8 7.7H15.2', accent: true },
    { part: 'keys', lines: CALC_KEYS.map(([x, y]) => key(x, y)).join(''), w: 2.2 },
    { part: 'k1', lines: key(12, 12.2), w: 2.2 },
    { part: 'k2', lines: key(9.1, 15), w: 2.2 },
    { part: 'k3', lines: key(14.9, 17.8), w: 2.2 },
  ],
  pivots: { display: [8.2, 7.7] },
  motion: [
    M.hop('k1', 0.9, { stiffness: 420, damping: 14, hit: H.at({ pitch: 1 }) }),
    M.hop('k2', 0.9, { stiffness: 420, damping: 14, delay: 0.1, hit: H.at({ pitch: 1.12, gain: 0.85 }) }),
    M.hop('k3', 0.9, { stiffness: 420, damping: 14, delay: 0.2, hit: H.at({ pitch: 1.26, gain: 0.85 }) }),
    { part: 'display', prop: 'scaleX', from: -0.7, stiffness: 260, damping: 13, delay: 0.26 },
  ],
  sound: { material: 'click', pitch: 1250, gain: 0.7 },
})

/* ---------- briefcase ---------- */
export const briefcase = /*#__PURE__*/ make({
  id: 'briefcase',
  name: 'Briefcase',
  category: 'office',
  tags: ['work', 'job', 'business', 'portfolio', 'career'],
  root: 'case',
  layers: [
    { lines: 'M8.8 7.2V5.6C8.8 4.7 9.5 4 10.4 4H13.6C14.5 4 15.2 4.7 15.2 5.6V7.2' },
    {
      part: 'body',
      shape: roundRect(2.5, 7, 19, 13.5, 2.6),
      line: roundRect(3.4, 7.9, 17.2, 11.7, 2),
      marks: 'M3 12.6H9.6M14.4 12.6H21',
      dots: roundRect(10.4, 11.2, 3.2, 2.8, 0.9),
      glint: 'M4.4 11V9.8C4.4 9.2 4.7 8.8 5.2 8.7',
    },
  ],
  pivots: { case: [12, 4], body: [12, 20.5] },
  motion: [
    M.hop('case', -2.6, { stiffness: 150, damping: 9, hit: H.land(1, 0.35) }),
    M.swing('case', 9, { stiffness: 120, damping: 6, delay: 0.04 }),
    M.stretchY('body', -0.08, { stiffness: 300, damping: 9, delay: 0.2 }),
  ],
  sound: { material: 'latch', pitch: 720, gain: 0.8 },
})

/* ---------- building ---------- */
const WINDOWS = [5.4, 9, 12.6].map((y) => roundRect(7.6, y, 2.6, 2.2, 0.6) + roundRect(13.8, y, 2.6, 2.2, 0.6)).join('')

export const building = /*#__PURE__*/ make({
  id: 'building',
  name: 'Building',
  category: 'office',
  tags: ['office', 'company', 'business', 'city', 'organization'],
  layers: [
    {
      part: 'tower',
      shape: roundRect(4.5, 2.5, 15, 19, 2),
      line: roundRect(5.4, 3.4, 13.2, 17.2, 1.5),
      dots: WINDOWS + 'M10.2 21.6V17.6C10.2 16.9 10.8 16.4 11.4 16.4H12.6C13.3 16.4 13.8 16.9 13.8 17.6V21.6Z',
      glint: 'M6.2 13.6V5.2',
    },
  ],
  pivots: { tower: [12, 21.5] },
  motion: [
    M.stretchY('tower', -0.45, { stiffness: 170, damping: 10, hit: H.land(1, 0.3) }),
    M.stretchX('tower', 0.12, { stiffness: 170, damping: 10 }),
  ],
  sound: { material: 'thud', pitch: 300, gain: 0.75 },
})

/* ---------- code ---------- */
export const code = /*#__PURE__*/ make({
  id: 'code',
  name: 'Code',
  category: 'development',
  tags: ['developer', 'html', 'source', 'brackets', 'embed'],
  layers: [
    { part: 'left', lines: 'M7.8 6.6L2.8 12L7.8 17.4', w: 2 },
    { part: 'right', lines: 'M16.2 6.6L21.2 12L16.2 17.4', w: 2 },
    { part: 'slash', lines: 'M13.7 4.6L10.3 19.4', w: 2 },
  ],
  pivots: { left: [2.8, 12], right: [21.2, 12], slash: [12, 12] },
  motion: [
    M.fromX('left', 3, { stiffness: 260, damping: 11, hit: H.land(1, 0.3) }),
    M.fromX('right', -3, { stiffness: 260, damping: 11, delay: 0.05, hit: H.land(1, 0.3) }),
    M.spin('slash', -40, { stiffness: 160, damping: 9 }),
  ],
  sound: { material: 'blip', pitch: 1100, gain: 0.6 },
})

/* ---------- terminal ---------- */
export const terminal = /*#__PURE__*/ make({
  id: 'terminal',
  name: 'Terminal',
  category: 'development',
  tags: ['console', 'command', 'shell', 'cli', 'prompt'],
  layers: [
    {
      part: 'window',
      shape: roundRect(2.5, 3.5, 19, 17, 3) + roundRect(4.4, 7.4, 15.2, 11.2, 1.4),
      rule: 'evenodd',
      line: roundRect(3.4, 4.4, 17.2, 15.2, 2.4) + 'M3.6 7.6H20.4',
      glint: 'M3.5 9.4V7C3.5 5.8 4.3 4.8 5.4 4.5',
    },
    { part: 'prompt', lines: 'M7.4 10.6L9.8 12.8L7.4 15', w: 1.9 },
    { part: 'cursor', lines: 'M12 15H15', w: 1.9 },
  ],
  pivots: { prompt: [8.6, 12.8], cursor: [12, 15] },
  motion: [
    M.nudge('prompt', 1.4, { stiffness: 320, damping: 9, hit: H.start }),
    { part: 'cursor', prop: 'opacity', from: -1, stiffness: 40, damping: 1.4, clamp: [0, 1], hit: { at: 'extremes', max: 4, floor: 0.4, gain: 0.5, pitch: 1.5 } },
  ],
  sound: { material: 'click', pitch: 1000, gain: 0.7 },
})

/* ---------- braces ---------- */
export const braces = /*#__PURE__*/ make({
  id: 'braces',
  name: 'Braces',
  category: 'development',
  tags: ['json', 'object', 'code', 'curly', 'variable'],
  layers: [
    { part: 'left', lines: 'M8.6 3.5H8.2C6.9 3.5 6.1 4.3 6.1 5.6V9.4C6.1 10.8 5.2 12 3.6 12C5.2 12 6.1 13.2 6.1 14.6V18.4C6.1 19.7 6.9 20.5 8.2 20.5H8.6', w: 2 },
    { part: 'right', lines: 'M15.4 3.5H15.8C17.1 3.5 17.9 4.3 17.9 5.6V9.4C17.9 10.8 18.8 12 20.4 12C18.8 12 17.9 13.2 17.9 14.6V18.4C17.9 19.7 17.1 20.5 15.8 20.5H15.4', w: 2 },
    { part: 'dot', shape: circle(12, 12, 1.5), accent: true, hidden: true },
  ],
  pivots: { left: [6, 12], right: [18, 12], dot: [12, 12] },
  motion: [
    M.fromX('left', 2.4, { stiffness: 240, damping: 8, hit: H.land(1, 0.3) }),
    M.fromX('right', -2.4, { stiffness: 240, damping: 8 }),
    M.appear('dot', { delay: 0.12, stiffness: 20, damping: 10 }),
    M.pop('dot', -0.9, { delay: 0.12, stiffness: 300, damping: 9, hit: H.at({ pitch: 1.5, gain: 0.5 }) }),
  ],
  sound: { material: 'pluck', pitch: 760, gain: 0.7 },
})

/* ---------- git branch, commit, merge (generic graph diagrams) ---------- */
const NODE_R = 2.5
const node = (x, y) => circle(x, y, NODE_R)
const nodeLine = (x, y) => circle(x, y, NODE_R - 0.4)

export const gitBranch = /*#__PURE__*/ make({
  id: 'gitBranch',
  name: 'Branch',
  category: 'development',
  tags: ['version control', 'fork', 'branch', 'workflow', 'split'],
  layers: [
    { part: 'main', shape: node(6.5, 5.5) + node(6.5, 18.5), line: nodeLine(6.5, 5.5) + nodeLine(6.5, 18.5), lines: 'M6.5 8.4V15.6', glint: 'M5.2 5.2C5.3 4.7 5.6 4.4 6.1 4.2' },
    { part: 'branch', shape: node(17.5, 6.5), line: nodeLine(17.5, 6.5), lines: 'M17.5 9.4C17.5 13.6 6.5 11.4 6.5 15.6' },
  ],
  pivots: { main: [6.5, 12], branch: [6.5, 15.6] },
  motion: [
    M.spin('branch', -55, { stiffness: 110, damping: 8, hit: H.land(1, 0.35) }),
    M.pop('main', -0.1, { stiffness: 280, damping: 10, hit: H.at({ pitch: 0.8, gain: 0.6 }) }),
  ],
  sound: { material: 'pluck', pitch: 880, gain: 0.7 },
})

export const gitCommit = /*#__PURE__*/ make({
  id: 'gitCommit',
  name: 'Commit',
  category: 'development',
  tags: ['version control', 'save', 'history', 'checkpoint', 'node'],
  layers: [
    { part: 'track', lines: 'M2.5 12H7.4M16.6 12H21.5', w: 1.9 },
    { part: 'node', shape: circle(12, 12, 4.3), line: circle(12, 12, 3.9), dots: circle(12, 12, 1.5), glint: 'M9.6 11C9.8 10.3 10.3 9.8 11 9.6' },
  ],
  pivots: { track: [12, 12], node: [12, 12] },
  motion: [
    M.fromX('node', -6, { stiffness: 170, damping: 11, hit: H.land(1, 0.35) }),
    M.spin('node', -180, { stiffness: 170, damping: 11 }),
    M.stretchX('track', -0.4, { stiffness: 260, damping: 10, delay: 0.06 }),
  ],
  sound: { material: 'pop', pitch: 700, gain: 0.75 },
})

export const gitMerge = /*#__PURE__*/ make({
  id: 'gitMerge',
  name: 'Merge',
  category: 'development',
  tags: ['version control', 'join', 'combine', 'pull request', 'workflow'],
  layers: [
    { part: 'main', shape: node(6.5, 5.5) + node(6.5, 18.5), line: nodeLine(6.5, 5.5) + nodeLine(6.5, 18.5), lines: 'M6.5 8.4V15.6', glint: 'M5.2 5.2C5.3 4.7 5.6 4.4 6.1 4.2' },
    { part: 'side', shape: node(17.5, 11.8), line: nodeLine(17.5, 11.8), lines: 'M6.5 8.4C6.5 10.6 8.4 11.8 10.6 11.8H14.6' },
  ],
  pivots: { main: [6.5, 5.5], side: [6.5, 8.4] },
  motion: [
    { part: 'side', prop: 'scaleX', from: -0.6, stiffness: 180, damping: 9, hit: H.land(1, 0.35) },
    M.pop('main', 0.14, { stiffness: 300, damping: 9, delay: 0.14, hit: H.at({ pitch: 1.3, gain: 0.6 }) }),
  ],
  sound: { material: 'bubble', pitch: 640, gain: 0.7 },
})

/* ---------- database ---------- */
const DISC = (top, h, first) =>
  `M4 ${top}A8 2.8 0 0 ${first ? 1 : 0} 20 ${top}V${n(top + h)}A8 2.8 0 0 1 4 ${n(top + h)}Z`

export const database = /*#__PURE__*/ make({
  id: 'database',
  name: 'Database',
  category: 'data',
  tags: ['storage', 'sql', 'server', 'data', 'records'],
  layers: [
    { part: 'd3', shape: DISC(14, 3.2) },
    { part: 'd2', shape: DISC(9.6, 3.2) },
    { part: 'd1', shape: DISC(5.4, 3), marks: 'M4.4 5.6A7.6 2.4 0 0 0 19.6 5.6', glint: 'M6.6 9.6V8.4' },
  ],
  pivots: { d1: [12, 7], d2: [12, 11.2], d3: [12, 15.6] },
  motion: [
    M.pop('d1', 0.16, { stiffness: 320, damping: 10, hit: H.at({ pitch: 1 }) }),
    M.pop('d2', 0.16, { stiffness: 320, damping: 10, delay: 0.08, hit: H.at({ pitch: 1.19, gain: 0.85 }) }),
    M.pop('d3', 0.16, { stiffness: 320, damping: 10, delay: 0.16, hit: H.at({ pitch: 1.41, gain: 0.75 }) }),
  ],
  sound: { material: 'blip', pitch: 700, gain: 0.6 },
})

/* ---------- server ---------- */
export const server = /*#__PURE__*/ make({
  id: 'server',
  name: 'Server',
  category: 'data',
  tags: ['hosting', 'rack', 'backend', 'cloud', 'infrastructure'],
  layers: [
    {
      part: 'u1',
      shape: roundRect(2.5, 3.5, 19, 7.6, 2.4),
      line: roundRect(3.4, 4.4, 17.2, 5.8, 1.8),
      marks: 'M10.6 7.3H17.4',
      dots: circle(6.7, 7.3, 1.15),
      glint: 'M4.4 7.6V6.6C4.4 6 4.7 5.6 5.2 5.4',
    },
    { part: 'u2', shape: roundRect(2.5, 12.9, 19, 7.6, 2.4), line: roundRect(3.4, 13.8, 17.2, 5.8, 1.8), marks: 'M10.6 16.7H17.4', dots: circle(6.7, 16.7, 1.15) },
  ],
  pivots: { u1: [12, 7.3], u2: [12, 16.7] },
  motion: [
    M.fromX('u2', 4, { stiffness: 220, damping: 12, hit: H.land(1, 0.3) }),
    M.fromX('u1', 4, { stiffness: 220, damping: 12, delay: 0.1, hit: H.land(1, 0.3) }),
  ],
  sound: { material: 'click', pitch: 800, gain: 0.75 },
})

/* ---------- cpu ---------- */
export const cpu = /*#__PURE__*/ make({
  id: 'cpu',
  name: 'CPU',
  category: 'data',
  tags: ['chip', 'processor', 'hardware', 'compute', 'silicon'],
  layers: [
    {
      part: 'pins',
      lines: 'M9.6 2.8V6.4M14.4 2.8V6.4M9.6 17.6V21.2M14.4 17.6V21.2M2.8 9.6H6.4M2.8 14.4H6.4M17.6 9.6H21.2M17.6 14.4H21.2',
    },
    { part: 'chip', shape: roundRect(6, 6, 12, 12, 2.4), marks: roundRect(9.3, 9.3, 5.4, 5.4, 1), glint: 'M7.6 11V8.6C7.6 8.1 7.9 7.7 8.4 7.6' },
  ],
  motion: [
    M.pop('chip', -0.14, { stiffness: 300, damping: 10, hit: H.start }),
    M.pop('pins', -0.3, { stiffness: 260, damping: 8, delay: 0.06, hit: H.at({ pitch: 1.5, gain: 0.5 }) }),
  ],
  sound: { material: 'zap', pitch: 1100, gain: 0.55 },
})

/* ---------- hard drive ---------- */
export const hardDrive = /*#__PURE__*/ make({
  id: 'hardDrive',
  name: 'Hard Drive',
  category: 'data',
  tags: ['storage', 'disk', 'hdd', 'save', 'backup'],
  layers: [
    {
      part: 'drive',
      shape: roundRect(2.5, 5, 19, 14, 3),
      line: roundRect(3.4, 5.9, 17.2, 12.2, 2.4),
      marks: 'M3 12.6H21',
      dots: circle(6.8, 15.8, 1.1) + circle(10, 15.8, 1.1),
      glint: 'M4.4 9.8V8.6C4.4 7.8 4.9 7.2 5.6 7',
    },
  ],
  pivots: { drive: [12, 19] },
  motion: [
    M.nudge('drive', 0.6, { stiffness: 1400, damping: 7, hit: H.ends(5, 0.3) }),
    M.pop('drive', -0.06, { stiffness: 300, damping: 10 }),
  ],
  sound: { material: 'ratchet', pitch: 1300, gain: 0.55 },
})

/* ---------- usb stick ---------- */
export const usb = /*#__PURE__*/ make({
  id: 'usb',
  name: 'USB',
  category: 'data',
  tags: ['flash drive', 'stick', 'storage', 'plug', 'connect'],
  root: 'usb',
  layers: [
    { part: 'plug', shape: roundRect(8.4, 2.5, 7.2, 6.6, 1.2), dots: roundRect(10, 4.4, 1.4, 1.8, 0.4) + roundRect(12.6, 4.4, 1.4, 1.8, 0.4) },
    { part: 'body', shape: roundRect(6.4, 8.8, 11.2, 12.7, 2.6), marks: 'M10.4 13H13.6', glint: 'M8.2 16.4V11.6C8.2 11 8.5 10.6 9 10.5' },
  ],
  pivots: { usb: [12, 21.5], plug: [12, 9] },
  motion: [
    M.fromY('usb', 3.5, { stiffness: 260, damping: 13, hit: H.land(1, 0.4) }),
    { part: 'usb', prop: 'scaleY', kick: -0.08, stiffness: 400, damping: 12, delay: 0.1 },
  ],
  sound: { material: 'latch', pitch: 900, gain: 0.8 },
})

/* ---------- webhook (three nodes passing an event round) ---------- */
const WH_C = [11.6, 11.4]
const WH_NODES = [-150, -30, 90].map((deg) => {
  const a = (deg * Math.PI) / 180
  return [n(WH_C[0] + Math.cos(a) * 7.6), n(WH_C[1] + Math.sin(a) * 7.6)]
})
const whLink = (p, q) => {
  const at = (from, to, d) => {
    const l = Math.hypot(to[0] - from[0], to[1] - from[1])
    return [n(from[0] + ((to[0] - from[0]) / l) * d), n(from[1] + ((to[1] - from[1]) / l) * d)]
  }
  const mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
  const c = [n(mid[0] - (WH_C[0] - mid[0]) * 0.5), n(mid[1] - (WH_C[1] - mid[1]) * 0.5)]
  const a = at(p, c, 3.4)
  const b = at(q, c, 3.4)
  return `M${a[0]} ${a[1]}Q${c[0]} ${c[1]} ${b[0]} ${b[1]}`
}

export const webhook = /*#__PURE__*/ make({
  id: 'webhook',
  name: 'Webhook',
  category: 'development',
  tags: ['api', 'integration', 'event', 'callback', 'automation'],
  root: 'hook',
  layers: [
    { lines: whLink(WH_NODES[0], WH_NODES[1]) + whLink(WH_NODES[1], WH_NODES[2]) + whLink(WH_NODES[2], WH_NODES[0]) },
    ...WH_NODES.map(([x, y], i) => ({
      part: `n${i + 1}`,
      shape: circle(x, y, NODE_R),
      line: circle(x, y, NODE_R - 0.4),
      glint: i === 0 ? `M${n(x - 1.3)} ${n(y - 0.3)}C${n(x - 1.2)} ${n(y - 0.8)} ${n(x - 0.9)} ${n(y - 1.1)} ${n(x - 0.4)} ${n(y - 1.3)}` : undefined,
    })),
  ],
  pivots: { hook: WH_C, n1: WH_NODES[0], n2: WH_NODES[1], n3: WH_NODES[2] },
  motion: [
    M.spin('hook', -40, { stiffness: 90, damping: 10 }),
    M.pop('n1', 0.4, { stiffness: 320, damping: 9, hit: H.at({ pitch: 1 }) }),
    M.pop('n2', 0.4, { stiffness: 320, damping: 9, delay: 0.1, hit: H.at({ pitch: 1.26, gain: 0.8 }) }),
    M.pop('n3', 0.4, { stiffness: 320, damping: 9, delay: 0.2, hit: H.at({ pitch: 1.5, gain: 0.7 }) }),
  ],
  sound: { material: 'chime', pitch: 1000, gain: 0.55 },
})

/* ---------- package (a taped box) ---------- */
const BOX = roundedPolygon([[12, 2.4], [20.6, 7], [20.6, 17], [12, 21.6], [3.4, 17], [3.4, 7]], 1.6)

export const packageBox = /*#__PURE__*/ make({
  id: 'packageBox',
  name: 'Package',
  category: 'commerce',
  tags: ['box', 'delivery', 'shipping', 'parcel', 'npm'],
  layers: [
    {
      part: 'box',
      shape: BOX,
      line: scaleAbs(BOX, 0.9, 12, 12),
      marks: 'M3.9 7.3L12 11.7L20.1 7.3M12 11.7V21.1M7.7 4.7L16.3 9.35V13.4',
      glint: 'M5.4 13.4V10.2',
    },
  ],
  pivots: { box: [12, 21.6] },
  motion: [
    M.fromY('box', -5, { stiffness: 220, damping: 13, hit: H.land(1, 0.4) }),
    { part: 'box', prop: 'scaleY', kick: -0.12, stiffness: 380, damping: 12, delay: 0.1 },
    { part: 'box', prop: 'scaleX', kick: 0.08, stiffness: 380, damping: 12, delay: 0.1 },
  ],
  sound: { material: 'wood', pitch: 380, gain: 0.85 },
})

/* ---------- layers ---------- */
export const layers = /*#__PURE__*/ make({
  id: 'layers',
  name: 'Layers',
  category: 'design',
  tags: ['stack', 'levels', 'arrange', 'order', 'overlay'],
  layers: [
    { part: 'l3', lines: 'M3.4 16.4L12 21L20.6 16.4', w: 2 },
    { part: 'l2', lines: 'M3.4 12L12 16.6L20.6 12', w: 2 },
    { part: 'l1', shape: roundedPolygon([[12, 2.8], [21, 7.6], [12, 12.4], [3, 7.6]], 1.4), glint: 'M7.4 7L10.4 5.4' },
  ],
  pivots: { l1: [12, 7.6], l2: [12, 14], l3: [12, 18.4] },
  motion: [
    M.fromY('l3', -5, { stiffness: 260, damping: 14, hit: H.land(1, 0.4) }),
    { part: 'l3', prop: 'opacity', from: -1, stiffness: 300, damping: 30, clamp: [0, 1] },
    M.fromY('l2', -5, { stiffness: 260, damping: 14, delay: 0.09, hit: { at: 'cross', max: 1, floor: 0.4, pitch: 1.19, gain: 0.85 } }),
    { part: 'l2', prop: 'opacity', from: -1, stiffness: 300, damping: 30, clamp: [0, 1], delay: 0.09 },
    M.fromY('l1', -5, { stiffness: 260, damping: 14, delay: 0.18, hit: { at: 'cross', max: 1, floor: 0.4, pitch: 1.41, gain: 0.75 } }),
    { part: 'l1', prop: 'opacity', from: -1, stiffness: 300, damping: 30, clamp: [0, 1], delay: 0.18 },
  ],
  sound: { material: 'pop', pitch: 600, gain: 0.7 },
})

/* ---------- component (four diamonds) ---------- */
const diamond = (cx, cy, s, r = 1) => roundedPolygon([[cx, cy - s], [cx + s, cy], [cx, cy + s], [cx - s, cy]], r)
const COMP = [[12, 6.6], [17.4, 12], [12, 17.4], [6.6, 12]]

export const component = /*#__PURE__*/ make({
  id: 'component',
  name: 'Component',
  category: 'design',
  tags: ['module', 'block', 'symbol', 'reusable', 'design system'],
  layers: COMP.map(([x, y], i) => ({
    part: `c${i + 1}`,
    shape: diamond(x, y, 4.2),
    line: diamond(x, y, 3.8, 0.8),
    glint: i === 0 ? 'M9.9 6.2L11.2 4.9' : undefined,
  })),
  pivots: Object.fromEntries(COMP.map((p, i) => [`c${i + 1}`, p])),
  motion: COMP.map((_, i) =>
    M.pop(`c${i + 1}`, -0.6, { stiffness: 300, damping: 10, delay: i * 0.07, hit: H.at({ pitch: [1, 1.12, 1.26, 1.5][i], gain: 1 - i * 0.1 }) })
  ),
  sound: { material: 'bubble', pitch: 800, gain: 0.6 },
})

/* ---------- cube ---------- */
export const cube = /*#__PURE__*/ make({
  id: 'cube',
  name: 'Cube',
  category: 'design',
  tags: ['3d', 'box', 'model', 'object', 'geometry'],
  root: 'cube',
  layers: [
    { part: 'left', shape: roundedPolygon([[3.2, 8.3], [11.3, 12.8], [11.3, 21.5], [3.2, 17]], 1.2) },
    { part: 'right', shape: roundedPolygon([[20.8, 8.3], [12.7, 12.8], [12.7, 21.5], [20.8, 17]], 1.2) },
    { part: 'top', shape: roundedPolygon([[12, 2.6], [20.2, 7.1], [12, 11.6], [3.8, 7.1]], 1.2), glint: 'M8 6.4L10.6 5' },
  ],
  pivots: { cube: [12, 12] },
  motion: [
    M.spin('cube', -60, { stiffness: 120, damping: 11, hit: H.land(1, 0.35) }),
    M.pop('cube', -0.12, { stiffness: 260, damping: 10 }),
  ],
  sound: { material: 'tin', pitch: 800, gain: 0.6 },
})

/* ---------- shapes ---------- */
const TRI_C = [17, 8.3]

export const shapes = /*#__PURE__*/ make({
  id: 'shapes',
  name: 'Shapes',
  category: 'design',
  tags: ['geometry', 'circle', 'square', 'triangle', 'elements'],
  layers: [
    { part: 'circ', shape: circle(7.6, 7.6, 4.6), glint: 'M4.9 7C5.1 5.9 5.9 5.1 7 4.9' },
    { part: 'tri', shape: roundedPolygon([[17, 2.8], [21.6, 11], [12.4, 11]], 1.2) },
    { part: 'sq', shape: roundRect(3, 13, 8.6, 8.6, 1.8) },
  ],
  pivots: { circ: [7.6, 12.2], tri: TRI_C, sq: [7.3, 17.3] },
  motion: [
    M.hop('circ', -2.4, { stiffness: 220, damping: 8, hit: H.land(1, 0.35) }),
    M.spin('tri', -120, { stiffness: 140, damping: 10, delay: 0.08, hit: H.at({ pitch: 1.26, gain: 0.8 }) }),
    M.pop('sq', -0.4, { stiffness: 300, damping: 10, delay: 0.16, hit: H.at({ pitch: 1.5, gain: 0.7 }) }),
  ],
  sound: { material: 'pop', pitch: 760, gain: 0.7 },
})

/* ---------- pen (a fountain nib) ---------- */
const NIB = roundedPolygon([[12, 21.6], [6, 12.6], [8.2, 7.2], [15.8, 7.2], [18, 12.6]], 1.2)

export const pen = /*#__PURE__*/ make({
  id: 'pen',
  name: 'Pen',
  category: 'editing',
  tags: ['write', 'sign', 'nib', 'vector', 'edit'],
  root: 'pen',
  layers: [
    { part: 'grip', shape: roundRect(7.6, 2.4, 8.8, 3.6, 1.3), line: roundRect(8, 2.8, 8, 2.8, 1) },
    { part: 'nib', shape: NIB, line: scaleAbs(NIB, 0.92, 12, 13), marks: 'M12 20.2V14.6', dots: circle(12, 12.6, 1.5), glint: 'M8.2 12.6L9.4 9.6' },
  ],
  pivots: { pen: [12, 21.6], grip: [12, 6] },
  motion: [
    M.swing('pen', 10, { stiffness: 220, damping: 5, hit: H.ends(3, 0.3) }),
    M.hop('grip', -1, { stiffness: 320, damping: 9, delay: 0.04 }),
  ],
  sound: { material: 'click', pitch: 1300, gain: 0.6 },
})

/* ---------- highlighter ---------- */
const HL_T = (d) => turn(d, -45, 0.8, -1.2)

export const highlighter = /*#__PURE__*/ make({
  id: 'highlighter',
  name: 'Highlighter',
  category: 'editing',
  tags: ['marker', 'highlight', 'emphasize', 'annotate', 'study'],
  layers: [
    { part: 'mark', lines: 'M3.2 21.2H11.4', w: 2.4, hidden: true },
    {
      part: 'marker',
      shape: HL_T(roundedPolygon([[7.2, 9.9], [10, 8.6], [21.4, 8.6], [21.4, 15.4], [10, 15.4], [7.2, 14.1]], 1)),
      marks: HL_T('M10.6 9V15M17.6 9V15'),
      glint: HL_T('M11.6 10.4H16'),
    },
    { part: 'tip', shape: HL_T(roundedPolygon([[6.6, 10.4], [6.6, 14], [2.8, 14], [2.8, 12.4]], 0.6)), accent: true },
  ],
  pivots: { marker: [7, 18], tip: [7, 18], mark: [3.2, 21.2] },
  motion: [
    M.nudge('marker', 2, { stiffness: 260, damping: 8, hit: H.ends(2, 0.35) }),
    { part: 'tip', prop: 'x', follow: { of: 'marker' } },
    M.appear('mark', { delay: 0.04 }),
    M.stretchX('mark', -1, { delay: 0.04, stiffness: 160, damping: 14 }),
  ],
  sound: { material: 'air', pitch: 900, gain: 0.7 },
})

/* ---------- eraser ---------- */
const ER_T = (d) => turn(d, -40, 0, -1.4)

export const eraser = /*#__PURE__*/ make({
  id: 'eraser',
  name: 'Eraser',
  category: 'editing',
  tags: ['erase', 'delete', 'clear', 'undo', 'rubber'],
  root: 'eraser',
  layers: [
    { lines: 'M3.4 21.2H11', w: 1.8 },
    {
      part: 'sleeve',
      shape: ER_T('M11 8.6H18.6Q20.4 8.6 20.4 10.4V13.6Q20.4 15.4 18.6 15.4H11Q10.6 15.4 10.6 15V9Q10.6 8.6 11 8.6Z'),
      glint: ER_T('M12.6 10.2H17'),
    },
    { part: 'rubber', shape: ER_T('M5.4 8.6H9.4Q9.8 8.6 9.8 9V15Q9.8 15.4 9.4 15.4H5.4Q3.6 15.4 3.6 13.6V10.4Q3.6 8.6 5.4 8.6Z'), accent: true },
  ],
  pivots: { eraser: [6, 18] },
  motion: [
    M.nudge('eraser', 1.6, { stiffness: 520, damping: 5, hit: H.ends(4, 0.3) }),
    { part: 'eraser', prop: 'rotate', kick: 3, stiffness: 520, damping: 6 },
  ],
  sound: { material: 'paper', pitch: 520, gain: 0.75 },
})

/* ---------- ruler ---------- */
const RU_T = (d) => turn(d, -45)
const RULER_TICKS = [5.6, 8.4, 11.2, 14, 16.8].map((x, i) => `M${x} 8.9V${i % 2 ? 10.8 : 12.4}`).join('')

export const ruler = /*#__PURE__*/ make({
  id: 'ruler',
  name: 'Ruler',
  category: 'design',
  tags: ['measure', 'size', 'dimensions', 'scale', 'length'],
  layers: [
    {
      part: 'ruler',
      shape: RU_T(roundedPolygon([[2, 8.4], [22, 8.4], [22, 15.6], [2, 15.6]], 1.6)),
      line: RU_T(roundedPolygon([[2.9, 9.3], [21.1, 9.3], [21.1, 14.7], [2.9, 14.7]], 1)),
      marks: RU_T(RULER_TICKS),
      glint: RU_T('M4.4 13.8V11.4'),
    },
  ],
  pivots: { ruler: [12, 12] },
  motion: [
    M.nudge('ruler', 1.8, { stiffness: 200, damping: 8, hit: H.ends(2, 0.35) }),
    M.hop('ruler', -1.8, { stiffness: 200, damping: 8 }),
  ],
  sound: { material: 'wood', pitch: 900, gain: 0.7 },
})

/* ---------- scissors ---------- */
const SC_T = (d) => turn(d, 45)
const ringPath = (c, ro, ri) => circle(c[0], c[1], ro) + circle(c[0], c[1], ri)
const SC_L_RING = rot([8.4, 18.4], 45)
const SC_R_RING = rot([15.6, 18.4], 45)
const SC_PIVOT = rot([12, 10.6], 45)
const SC_BLADE = [[7.4, 15], [10.6, 10.4], [14.2, 2.6], [13.8, 10.8], [10.6, 15.6]]
const mirror = (pts) => pts.map(([x, y]) => [n(24 - x), y])

export const scissors = /*#__PURE__*/ make({
  id: 'scissors',
  name: 'Scissors',
  category: 'editing',
  tags: ['cut', 'trim', 'snip', 'clip', 'crop'],
  layers: [
    {
      part: 'a',
      shape: ringPath(SC_L_RING, 3.1, 1.5) + SC_T(roundedPolygon(SC_BLADE, 0.8)),
      rule: 'evenodd',
      line: circle(SC_L_RING[0], SC_L_RING[1], 2.3) + SC_T('M9.6 15.6L11.8 11.4C12.6 9.6 13.4 6.6 13.9 3.6'),
      glint: `M${n(SC_L_RING[0] - 2.3)} ${n(SC_L_RING[1] - 0.2)}C${n(SC_L_RING[0] - 2.2)} ${n(SC_L_RING[1] - 1)} ${n(SC_L_RING[0] - 1.6)} ${n(SC_L_RING[1] - 1.7)} ${n(SC_L_RING[0] - 0.8)} ${n(SC_L_RING[1] - 2.1)}`,
    },
    {
      part: 'b',
      shape: ringPath(SC_R_RING, 3.1, 1.5) + SC_T(roundedPolygon(mirror(SC_BLADE), 0.8)),
      rule: 'evenodd',
      line: circle(SC_R_RING[0], SC_R_RING[1], 2.3) + SC_T('M14.4 15.6L12.2 11.4C11.4 9.6 10.6 6.6 10.1 3.6'),
    },
  ],
  pivots: { a: SC_PIVOT, b: SC_PIVOT },
  motion: [
    M.swing('a', -9, { stiffness: 380, damping: 9, hit: H.ends(2, 0.4) }),
    M.swing('b', 9, { stiffness: 380, damping: 9 }),
  ],
  sound: { material: 'shutter', pitch: 1200, gain: 0.7 },
})

/* ---------- crop ---------- */
export const crop = /*#__PURE__*/ make({
  id: 'crop',
  name: 'Crop',
  category: 'editing',
  tags: ['trim', 'resize', 'frame', 'cut', 'image'],
  layers: [
    { part: 'a', lines: 'M6.5 2.5V15.5C6.5 16.6 7.4 17.5 8.5 17.5H21.5', w: 2 },
    { part: 'b', lines: 'M2.5 6.5H15.5C16.6 6.5 17.5 7.4 17.5 8.5V21.5', w: 2 },
  ],
  pivots: { a: [6.5, 17.5], b: [17.5, 6.5] },
  motion: [
    M.fromX('a', -2.4, { stiffness: 260, damping: 11 }),
    M.fromY('a', 2.4, { stiffness: 260, damping: 11, hit: H.land(1, 0.35) }),
    M.fromX('b', 2.4, { stiffness: 260, damping: 11, delay: 0.05 }),
    M.fromY('b', -2.4, { stiffness: 260, damping: 11, delay: 0.05, hit: { at: 'cross', max: 1, floor: 0.35, pitch: 1.2, gain: 0.8 } }),
  ],
  sound: { material: 'latch', pitch: 1100, gain: 0.7 },
})

/* ---------- type (a serif T) ---------- */
const TYPE_T = roundedPolygon(
  [[4, 3.5], [20, 3.5], [20, 8], [18.2, 8], [17.4, 6.4], [14, 6.4], [14, 18.6], [15.8, 18.6], [15.8, 20.5], [8.2, 20.5], [8.2, 18.6], [10, 18.6], [10, 6.4], [6.6, 6.4], [5.8, 8], [4, 8]],
  0.7
)

export const type = /*#__PURE__*/ make({
  id: 'type',
  name: 'Type',
  category: 'text',
  tags: ['text', 'font', 'typography', 'letter', 'typeface'],
  layers: [{ part: 'glyph', shape: TYPE_T, line: scaleAbs(TYPE_T, 0.92, 12, 12), glint: 'M11.2 16.4V8.2' }],
  pivots: { glyph: [12, 20.5] },
  motion: [
    M.fromY('glyph', -4, { stiffness: 240, damping: 12, hit: H.land(1, 0.35) }),
    M.swing('glyph', 6, { stiffness: 200, damping: 6, delay: 0.08 }),
  ],
  sound: { material: 'wood', pitch: 680, gain: 0.75 },
})

/* ---------- bold ---------- */
const BOLD =
  'M6 3.5H13C16 3.5 18 5.4 18 7.8C18 9.4 17.2 10.6 16 11.2C17.8 11.9 19 13.5 19 15.6C19 18.6 16.7 20.5 13.6 20.5H6C5.4 20.5 5 20.1 5 19.5V4.5C5 3.9 5.4 3.5 6 3.5Z' +
  'M9 6.8H12.6C13.6 6.8 14.2 7.5 14.2 8.4C14.2 9.3 13.6 10 12.6 10H9Z' +
  'M9 13.2H13.2C14.4 13.2 15.1 13.9 15.1 14.9C15.1 15.9 14.4 16.6 13.2 16.6H9Z'

export const bold = /*#__PURE__*/ make({
  id: 'bold',
  name: 'Bold',
  category: 'text',
  tags: ['text', 'format', 'strong', 'weight', 'emphasis'],
  layers: [{ part: 'glyph', shape: BOLD, rule: 'evenodd', glint: 'M6.6 11V5.6' }],
  pivots: { glyph: [12, 20.5] },
  motion: [
    M.pop('glyph', 0.22, { stiffness: 260, damping: 8, hit: H.start }),
    M.stretchX('glyph', 0.12, { stiffness: 220, damping: 7 }),
  ],
  sound: { material: 'pop', pitch: 520, gain: 0.8 },
})

/* ---------- italic ---------- */
const ITALIC = roundedPolygon(
  [[10, 3.5], [19, 3.5], [19, 6.2], [15.4, 6.2], [11.5, 17.8], [14, 17.8], [14, 20.5], [5, 20.5], [5, 17.8], [8.6, 17.8], [12.5, 6.2], [10, 6.2]],
  0.6
)

export const italic = /*#__PURE__*/ make({
  id: 'italic',
  name: 'Italic',
  category: 'text',
  tags: ['text', 'format', 'slant', 'emphasis', 'style'],
  layers: [{ part: 'glyph', shape: ITALIC, line: scaleAbs(ITALIC, 0.92, 12, 12), glint: 'M11.4 5H13.6' }],
  pivots: { glyph: [9.5, 20.5] },
  motion: [M.swing('glyph', -10, { stiffness: 150, damping: 6, hit: H.ends(2, 0.35) })],
  sound: { material: 'pluck', pitch: 700, gain: 0.7 },
})

/* ---------- align left ---------- */
const ALIGN = ['M4 6H20', 'M4 10H14', 'M4 14H20', 'M4 18H11']

export const alignLeft = /*#__PURE__*/ make({
  id: 'alignLeft',
  name: 'Align Left',
  category: 'text',
  tags: ['text', 'paragraph', 'format', 'alignment', 'justify'],
  layers: ALIGN.map((d, i) => ({ part: `l${i + 1}`, lines: d, w: 2 })),
  pivots: { l1: [4, 6], l2: [4, 10], l3: [4, 14], l4: [4, 18] },
  motion: ALIGN.map((_, i) =>
    M.fromX(`l${i + 1}`, 5, { stiffness: 240, damping: 12, delay: i * 0.06, hit: { at: 'cross', max: 1, floor: 0.4, pitch: [1, 1.12, 1.26, 1.5][i], gain: 1 - i * 0.12 } })
  ),
  sound: { material: 'tin', pitch: 1100, gain: 0.55 },
})

export const setH = [
  fileText, fileCode, fileZip, fileAudio, fileVideo, files, folderOpen, book, bookOpen, notebook,
  newspaper, scroll, receipt, stamp, mailOpen, calculator, briefcase, building, code, terminal,
  braces, gitBranch, gitCommit, gitMerge, database, server, cpu, hardDrive, usb, webhook,
  packageBox, layers, component, cube, shapes, pen, highlighter, eraser, ruler, scissors,
  crop, type, bold, italic, alignLeft,
]
