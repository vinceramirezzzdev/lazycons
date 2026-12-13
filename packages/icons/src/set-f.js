/* Set F: arrows, navigation and layout. Built with the icon factory (see _make.js). */
import { make, M, H } from './_make.js'
import { circle, roundRect, roundedPolygon, scaleAbs } from './_kit.js'

const n = (v) => +v.toFixed(2)
const pt = ([x, y]) => `${x} ${y}`
/** A point on a circle; 0° is to the right, angles turn clockwise on screen. */
const onCircle = (deg, r, cx = 12, cy = 12) => {
  const a = (deg * Math.PI) / 180
  return [n(cx + Math.cos(a) * r), n(cy + Math.sin(a) * r)]
}
/** A sound-only channel: a hit at `delay` with no movement. */
const tick = (part, delay, pitch = 1, gain = 1) => ({ part, prop: 'x', stiffness: 300, damping: 20, delay, hit: H.at({ pitch, gain }) })
/** A ring (two circles, even-odd). */
const ring = (cx, cy, ro, ri) => circle(cx, cy, ro) + circle(cx, cy, ri)
/** A window frame: a rounded rectangle with a rounded hole, `t` thick (even-odd). */
const frame = (x, y, w, h, r, t = 2) => roundRect(x, y, w, h, r) + roundRect(x + t, y + t, w - 2 * t, h - 2 * t, Math.max(r - t, 0.8))

/**
 * Maps every point of an absolute path (M L C Q S T H V Z) through f. H and V become L,
 * so a path can be mirrored or turned on its side: one arrow drawn, four directions made.
 */
const mapPath = (d, f) => {
  const per = { M: 1, L: 1, T: 1, Q: 2, S: 2, C: 3 }
  let out = ''
  let cmd = ''
  let cur = [0, 0]
  let start = [0, 0]
  let buf = []
  let k = 0
  for (const t of d.match(/[A-Za-z]|-?\d*\.?\d+/g)) {
    if (/[A-Za-z]/.test(t)) {
      cmd = t
      k = 0
      if (t === 'Z') {
        out += 'Z'
        cur = start
      }
      continue
    }
    buf.push(+t)
    if (cmd === 'H' || cmd === 'V') {
      cur = cmd === 'H' ? [buf[0], cur[1]] : [cur[0], buf[0]]
      out += 'L' + pt(f(cur).map(n))
      buf = []
    } else if (buf.length === 2) {
      const p = [buf[0], buf[1]]
      out += (k % per[cmd] === 0 ? (cmd === 'M' && k > 0 ? 'L' : cmd) : ' ') + pt(f(p).map(n))
      k++
      buf = []
      if (k % per[cmd] === 0) cur = p
      if (cmd === 'M' && k === 1) start = p
    }
  }
  return out
}
const flipX = (d) => mapPath(d, ([x, y]) => [24 - x, y])
const flipY = (d) => mapPath(d, ([x, y]) => [x, 24 - y])
/** Mirror about the main diagonal: up becomes left, down becomes right. */
const swapXY = (d) => mapPath(d, ([x, y]) => [y, x])

/* ---------- straight arrows ---------- */
const ARROW_UP = 'M12 19.6V5M5.8 11.2L12 5L18.2 11.2'

const straightArrow = (id, name, d, tail, axis, dir, tags, sound) =>
  make({
    id,
    name,
    category: 'arrows',
    tags: ['arrow', 'direction', ...tags],
    layers: [{ part: 'arrow', lines: d, w: 2.2 }],
    pivots: { arrow: tail },
    motion: [
      { part: 'arrow', prop: axis, kick: 3.4 * dir, stiffness: 170, damping: 8, hit: H.start },
      { part: 'arrow', prop: axis === 'y' ? 'scaleY' : 'scaleX', kick: 0.16, stiffness: 260, damping: 9 },
      { part: 'arrow', prop: axis === 'y' ? 'scaleX' : 'scaleY', kick: -0.12, stiffness: 260, damping: 9, delay: 0.04 },
    ],
    sound,
  })

export const arrowUp = /*#__PURE__*/ straightArrow('arrowUp', 'Arrow up', ARROW_UP, [12, 19.6], 'y', -1, ['up', 'top', 'increase', 'north'], { material: 'air', pitch: 980, gain: 0.7 })
export const arrowDown = /*#__PURE__*/ straightArrow('arrowDown', 'Arrow down', flipY(ARROW_UP), [12, 4.4], 'y', 1, ['down', 'bottom', 'decrease', 'south'], { material: 'drop', pitch: 720, gain: 0.7 })
export const arrowLeft = /*#__PURE__*/ straightArrow('arrowLeft', 'Arrow left', swapXY(ARROW_UP), [19.6, 12], 'x', -1, ['left', 'back', 'previous', 'west'], { material: 'click', pitch: 900, gain: 0.7 })
export const arrowRight = /*#__PURE__*/ straightArrow('arrowRight', 'Arrow right', flipX(swapXY(ARROW_UP)), [4.4, 12], 'x', 1, ['right', 'next', 'forward', 'east'], { material: 'click', pitch: 1060, gain: 0.7 })

/* ---------- diagonal arrows ---------- */
const ARROW_UR = 'M6.4 17.6L17 7M8.6 7H17V15.4'

const diagonalArrow = (id, name, d, tail, dir, tags, sound) =>
  make({
    id,
    name,
    category: 'arrows',
    tags: ['arrow', 'diagonal', ...tags],
    layers: [{ part: 'arrow', lines: d, w: 2.2 }],
    pivots: { arrow: tail },
    motion: [
      M.nudge('arrow', 2.6 * dir, { stiffness: 170, damping: 8, hit: H.start }),
      M.hop('arrow', -2.6 * dir, { stiffness: 170, damping: 8 }),
      M.pop('arrow', 0.12, { stiffness: 260, damping: 9, delay: 0.03 }),
    ],
    sound,
  })

export const arrowUpRight = /*#__PURE__*/ diagonalArrow('arrowUpRight', 'Arrow up right', ARROW_UR, [6.4, 17.6], 1, ['north east', 'open', 'outward', 'trend'], { material: 'blip', pitch: 1100, gain: 0.6 })
export const arrowDownLeft = /*#__PURE__*/ diagonalArrow('arrowDownLeft', 'Arrow down left', flipX(flipY(ARROW_UR)), [17.6, 6.4], -1, ['south west', 'inward', 'return'], { material: 'blip', pitch: 820, gain: 0.6 })

/* ---------- chevrons ---------- */
const CHEV_UP = 'M6.2 14.8L12 9L17.8 14.8'

const chevron = (id, name, d, axis, dir, tags, sound) =>
  make({
    id,
    name,
    category: 'arrows',
    tags: ['chevron', 'caret', ...tags],
    layers: [{ part: 'chev', lines: d, w: 2.3 }],
    motion: [
      { part: 'chev', prop: axis, kick: 3.2 * dir, stiffness: 230, damping: 7, hit: H.start },
      { part: 'chev', prop: axis === 'y' ? 'scaleX' : 'scaleY', kick: 0.2, stiffness: 300, damping: 9, delay: 0.17, hit: H.at({ pitch: 0.8, gain: 0.45 }) },
    ],
    sound,
  })

export const chevronUp = /*#__PURE__*/ chevron('chevronUp', 'Chevron up', CHEV_UP, 'y', -1, ['up', 'collapse', 'less'], { material: 'pop', pitch: 1000, gain: 0.7 })
export const chevronDown = /*#__PURE__*/ chevron('chevronDown', 'Chevron down', flipY(CHEV_UP), 'y', 1, ['down', 'expand', 'more', 'dropdown'], { material: 'pop', pitch: 800, gain: 0.7 })
export const chevronLeft = /*#__PURE__*/ chevron('chevronLeft', 'Chevron left', swapXY(CHEV_UP), 'x', -1, ['left', 'back', 'previous'], { material: 'click', pitch: 1150, gain: 0.7 })
export const chevronRight = /*#__PURE__*/ chevron('chevronRight', 'Chevron right', flipX(swapXY(CHEV_UP)), 'x', 1, ['right', 'next', 'forward'], { material: 'click', pitch: 1250, gain: 0.7 })

/* ---------- double chevrons ---------- */
const CHEVS_A = 'M11.4 6.2L5.6 12L11.4 17.8'
const CHEVS_B = 'M18.2 6.2L12.4 12L18.2 17.8'

const chevrons = (id, name, a, b, dir, tags, sound) =>
  make({
    id,
    name,
    category: 'arrows',
    tags: ['chevrons', 'double', 'skip', ...tags],
    layers: [
      { part: 'a', lines: a, w: 2.2 },
      { part: 'b', lines: b, w: 2.2 },
    ],
    motion: [
      M.nudge('a', 3 * dir, { stiffness: 200, damping: 8, hit: H.start }),
      M.nudge('b', 3 * dir, { stiffness: 200, damping: 8, delay: 0.08, hit: H.at({ pitch: 1.18, gain: 0.7 }) }),
    ],
    sound,
  })

export const chevronsLeft = /*#__PURE__*/ chevrons('chevronsLeft', 'Chevrons left', CHEVS_A, CHEVS_B, -1, ['first', 'rewind', 'start', 'left'], { material: 'blip', pitch: 900, gain: 0.6 })
export const chevronsRight = /*#__PURE__*/ chevrons('chevronsRight', 'Chevrons right', flipX(CHEVS_A), flipX(CHEVS_B), 1, ['last', 'fast forward', 'end', 'right'], { material: 'blip', pitch: 1000, gain: 0.6 })

/* ---------- undo, redo ---------- */
const UNDO = 'M9 5L5 9L9 13M5 9H14.2C16.9 9 19 11.1 19 13.8C19 16.5 16.9 18.6 14.2 18.6H10.4'

const hook = (id, name, d, dir, tags, sound) =>
  make({
    id,
    name,
    category: 'arrows',
    tags: ['history', ...tags],
    layers: [{ part: 'hook', lines: d, w: 2.1 }],
    pivots: { hook: [dir < 0 ? 14.2 : 9.8, 13.8] },
    motion: [
      M.swing('hook', 16 * dir, { stiffness: 120, damping: 6, hit: H.ends(2, 0.35) }),
      M.nudge('hook', 1.8 * dir, { stiffness: 200, damping: 9 }),
    ],
    sound,
  })

export const undo = /*#__PURE__*/ hook('undo', 'Undo', UNDO, -1, ['back', 'revert', 'step back', 'cancel'], { material: 'pluck', pitch: 600, gain: 0.7 })
export const redo = /*#__PURE__*/ hook('redo', 'Redo', flipX(UNDO), 1, ['forward', 'again', 'repeat', 'step forward'], { material: 'pluck', pitch: 760, gain: 0.7 })

/* ---------- rotate ---------- */
/** An arc of radius r round (cx, cy) from a0 to a1, clockwise or not, with a filled head at a1. */
const turnArrow = (a0, a1, cw, r = 7.4, cx = 12, cy = 12.4) => {
  const s = onCircle(a0, r, cx, cy)
  const e = onCircle(a1, r, cx, cy)
  const sweep = cw ? (a1 - a0 + 360) % 360 : (a0 - a1 + 360) % 360
  const rad = (a1 * Math.PI) / 180
  const sg = cw ? 1 : -1
  const t = [-Math.sin(rad) * sg, Math.cos(rad) * sg]
  const nr = [Math.cos(rad), Math.sin(rad)]
  const P = (a, b) => [n(e[0] + t[0] * a + nr[0] * b), n(e[1] + t[1] * a + nr[1] * b)]
  return {
    arc: `M${pt(s)}A${r} ${r} 0 ${sweep > 180 ? 1 : 0} ${cw ? 1 : 0} ${pt(e)}`,
    head: roundedPolygon([P(3.4, 0), P(-1, 3.2), P(-1, -3.2)], 0.7),
    headLine: roundedPolygon([P(2.3, 0), P(-0.5, 2.2), P(-0.5, -2.2)], 0.4),
  }
}
const CW = turnArrow(30, 286, true)
const CCW = turnArrow(150, 254, false)

const rotateIcon = (id, name, T, dir, tags, sound) =>
  make({
    id,
    name,
    category: 'arrows',
    tags: ['rotate', 'turn', ...tags],
    root: 'turn',
    layers: [
      { lines: T.arc, w: 2.1 },
      { part: 'head', shape: T.head, line: T.headLine, accent: true },
    ],
    pivots: { turn: [12, 12.4] },
    motion: [
      M.spin('turn', -80 * dir, { stiffness: 70, damping: 6, hit: H.land(2, 0.3) }),
      M.pop('head', 0.35, { stiffness: 300, damping: 9, delay: 0.05, hit: H.at({ pitch: 1.25, gain: 0.45 }) }),
    ],
    sound,
  })

export const rotateCcw = /*#__PURE__*/ rotateIcon('rotateCcw', 'Rotate left', CCW, -1, ['counterclockwise', 'anticlockwise', 'left', 'reset'], { material: 'air', pitch: 620, gain: 0.7 })
export const rotateCw = /*#__PURE__*/ rotateIcon('rotateCw', 'Rotate right', CW, 1, ['clockwise', 'right', 'reload'], { material: 'air', pitch: 720, gain: 0.7 })

/* ---------- shuffle ---------- */
const SHUF_A = 'M3.4 7.2H6C8.4 7.2 9.9 8.7 12 12C14.1 15.3 15.6 16.8 18 16.8H20.4M17.8 14.2L20.4 16.8L17.8 19.4'
const SHUF_B = 'M3.4 16.8H6C8.4 16.8 9.9 15.3 12 12C14.1 8.7 15.6 7.2 18 7.2H20.4M17.8 4.6L20.4 7.2L17.8 9.8'

export const shuffle = /*#__PURE__*/ make({
  id: 'shuffle',
  name: 'Shuffle',
  category: 'arrows',
  tags: ['random', 'mix', 'playlist', 'cross', 'arrows'],
  layers: [
    { part: 'a', lines: SHUF_A, w: 2 },
    { part: 'b', lines: SHUF_B, w: 2 },
  ],
  motion: [
    M.nudge('a', 2.2, { stiffness: 190, damping: 8, hit: H.start }),
    M.hop('a', 1.6, { stiffness: 190, damping: 8 }),
    M.nudge('b', 2.2, { stiffness: 190, damping: 8, delay: 0.08, hit: H.at({ pitch: 1.2, gain: 0.7 }) }),
    M.hop('b', -1.6, { stiffness: 190, damping: 8, delay: 0.08 }),
  ],
  sound: { material: 'paper', pitch: 1000, gain: 0.7 },
})

/* ---------- repeat ---------- */
const REP_TOP = 'M4.6 12.8V10.4C4.6 8.7 5.9 7.4 7.6 7.4H19.2M16.4 4.6L19.2 7.4L16.4 10.2'
const turn180 = (d) => mapPath(d, ([x, y]) => [24 - x, 24 - y])

export const repeat = /*#__PURE__*/ make({
  id: 'repeat',
  name: 'Repeat',
  category: 'arrows',
  tags: ['loop', 'again', 'cycle', 'replay', 'arrows'],
  root: 'loop',
  layers: [
    { part: 'top', lines: REP_TOP, w: 2 },
    { part: 'bottom', lines: turn180(REP_TOP), w: 2 },
  ],
  motion: [
    M.spin('loop', -180, { stiffness: 50, damping: 9, hit: H.start }),
    M.nudge('top', 1.6, { stiffness: 220, damping: 8, delay: 0.3 }),
    M.nudge('bottom', -1.6, { stiffness: 220, damping: 8, delay: 0.3, hit: H.at({ pitch: 1.2, gain: 0.6 }) }),
  ],
  sound: { material: 'ratchet', pitch: 900, gain: 0.7 },
})

/* ---------- swap ---------- */
const SWAP_TOP = 'M4.4 8H19M15.6 4.6L19 8L15.6 11.4'

export const swap = /*#__PURE__*/ make({
  id: 'swap',
  name: 'Swap',
  category: 'arrows',
  tags: ['exchange', 'switch', 'transfer', 'trade', 'arrows'],
  layers: [
    { part: 'top', lines: SWAP_TOP, w: 2.1 },
    { part: 'bottom', lines: mapPath(SWAP_TOP, ([x, y]) => [24 - x, y + 8]), w: 2.1 },
  ],
  motion: [
    M.nudge('top', 3, { stiffness: 190, damping: 8, hit: H.start }),
    M.nudge('bottom', -3, { stiffness: 190, damping: 8, delay: 0.07, hit: H.at({ pitch: 0.85, gain: 0.8 }) }),
  ],
  sound: { material: 'tin', pitch: 950, gain: 0.6 },
})

/* ---------- expand, shrink ---------- */
const EXP_NE = 'M13.8 10.2L19.2 4.8M14.6 4.8H19.2V9.4'
const SHR_NE = 'M19.4 4.6L14 10M14 5.4V10H18.6'

const corners = (id, name, ne, dir, tags, sound) =>
  make({
    id,
    name,
    category: 'arrows',
    tags: ['arrows', 'fullscreen', 'resize', ...tags],
    layers: [
      { part: 'ne', lines: ne, w: 2.1 },
      { part: 'sw', lines: turn180(ne), w: 2.1 },
    ],
    motion: [
      M.nudge('ne', 1.9 * dir, { stiffness: 210, damping: 8, hit: H.start }),
      M.hop('ne', -1.9 * dir, { stiffness: 210, damping: 8 }),
      M.nudge('sw', -1.9 * dir, { stiffness: 210, damping: 8, delay: 0.03 }),
      M.hop('sw', 1.9 * dir, { stiffness: 210, damping: 8, delay: 0.03, hit: H.at({ pitch: 1.1, gain: 0.6 }) }),
    ],
    sound,
  })

export const expand = /*#__PURE__*/ corners('expand', 'Expand', EXP_NE, 1, ['maximize', 'enlarge', 'grow', 'open'], { material: 'pop', pitch: 640, gain: 0.7 })
export const shrink = /*#__PURE__*/ corners('shrink', 'Shrink', SHR_NE, -1, ['minimize', 'collapse', 'reduce', 'exit fullscreen'], { material: 'bubble', pitch: 560, gain: 0.7 })

/* ---------- move ---------- */
const ARM_UP = 'M12 12V3.6M9.5 6.1L12 3.6L14.5 6.1'
const turn90 = (d) => mapPath(d, ([x, y]) => [24 - y, x])
const MOVE_ARMS = { u: ARM_UP, r: turn90(ARM_UP), d: turn180(ARM_UP), l: turn90(turn180(ARM_UP)) }

export const move = /*#__PURE__*/ make({
  id: 'move',
  name: 'Move',
  category: 'arrows',
  tags: ['drag', 'pan', 'arrows', 'position', 'reorder'],
  layers: Object.entries(MOVE_ARMS).map(([part, lines]) => ({ part, lines, w: 2 })),
  motion: [
    { part: 'u', prop: 'scaleY', kick: 0.22, stiffness: 260, damping: 9, hit: H.at({ pitch: 1, gain: 0.8 }) },
    { part: 'r', prop: 'scaleX', kick: 0.22, stiffness: 260, damping: 9, delay: 0.06, hit: H.at({ pitch: 1.12, gain: 0.7 }) },
    { part: 'd', prop: 'scaleY', kick: 0.22, stiffness: 260, damping: 9, delay: 0.12, hit: H.at({ pitch: 1.25, gain: 0.6 }) },
    { part: 'l', prop: 'scaleX', kick: 0.22, stiffness: 260, damping: 9, delay: 0.18, hit: H.at({ pitch: 1.4, gain: 0.55 }) },
  ],
  sound: { material: 'wood', pitch: 900, gain: 0.7 },
})

/* ---------- external link ---------- */
export const externalLink = /*#__PURE__*/ make({
  id: 'externalLink',
  name: 'External link',
  category: 'arrows',
  tags: ['open', 'new tab', 'outside', 'launch', 'share'],
  layers: [
    { part: 'box', lines: 'M10.8 5H7.4C6 5 4.8 6.2 4.8 7.6V16.6C4.8 18 6 19.2 7.4 19.2H16.4C17.8 19.2 19 18 19 16.6V13.2', w: 2 },
    { part: 'arrow', lines: 'M14 4.6H19.4V10M19.4 4.6L11.8 12.2', w: 2 },
  ],
  pivots: { box: [12, 12], arrow: [11.8, 12.2] },
  motion: [
    M.nudge('arrow', 2.2, { stiffness: 190, damping: 8, hit: H.start }),
    M.hop('arrow', -2.2, { stiffness: 190, damping: 8 }),
    M.pop('box', -0.07, { stiffness: 280, damping: 10, delay: 0.05 }),
  ],
  sound: { material: 'blip', pitch: 1150, gain: 0.6 },
})

/* ---------- log in, log out ---------- */
const door = (id, name, x, knobX, arrow, tags, sound) =>
  make({
    id,
    name,
    category: 'navigation',
    tags: ['door', 'account', ...tags],
    layers: [
      { part: 'door', shape: roundRect(x, 3.2, 7.6, 17.6, 2.2), dots: circle(knobX, 12.4, 1), glint: `M${n(x + 1.6)} 9.2V6.6C${n(x + 1.6)} 6 ${n(x + 1.9)} 5.6 ${n(x + 2.4)} 5.4` },
      { part: 'arrow', lines: arrow, w: 2.1 },
    ],
    pivots: { door: [x < 12 ? x : x + 7.6, 12], arrow: [12, 12] },
    motion: [
      M.nudge('arrow', 2.6, { stiffness: 190, damping: 8, hit: H.start }),
      { part: 'door', prop: 'scaleX', kick: -0.14, stiffness: 260, damping: 9, delay: 0.1, hit: H.at({ pitch: 0.8, gain: 0.5 }) },
    ],
    sound,
  })

export const logIn = /*#__PURE__*/ door('logIn', 'Log in', 13.2, 15.6, 'M3.6 12H10.6M7.6 9L10.6 12L7.6 15', ['sign in', 'enter', 'login'], { material: 'latch', pitch: 900, gain: 0.7 })
export const logOut = /*#__PURE__*/ door('logOut', 'Log out', 3.2, 8.4, 'M13.4 12H20.4M17.4 9L20.4 12L17.4 15', ['sign out', 'exit', 'leave', 'logout'], { material: 'latch', pitch: 720, gain: 0.7 })

/* ---------- target ---------- */
export const target = /*#__PURE__*/ make({
  id: 'target',
  name: 'Target',
  category: 'navigation',
  tags: ['goal', 'aim', 'bullseye', 'focus', 'objective'],
  layers: [
    { part: 'outer', shape: ring(12, 12, 9.4, 7.3), rule: 'evenodd', line: circle(12, 12, 8.4), glint: 'M4.15 9.14A8.35 8.35 0 0 1 7.21 5.16' },
    { part: 'mid', shape: ring(12, 12, 5.2, 3.2), rule: 'evenodd', line: circle(12, 12, 4.2) },
    { part: 'dot', shape: circle(12, 12, 1.6), accent: true },
  ],
  motion: [
    M.pop('outer', -0.4, { stiffness: 300, damping: 10, hit: H.start }),
    M.pop('mid', -0.5, { stiffness: 300, damping: 10, delay: 0.07, hit: H.at({ pitch: 1.2, gain: 0.7 }) }),
    M.pop('dot', -0.9, { stiffness: 320, damping: 10, delay: 0.14, hit: H.at({ pitch: 1.45, gain: 0.6 }) }),
  ],
  sound: { material: 'pop', pitch: 560, gain: 0.8 },
})

/* ---------- crosshair ---------- */
export const crosshair = /*#__PURE__*/ make({
  id: 'crosshair',
  name: 'Crosshair',
  category: 'navigation',
  tags: ['aim', 'locate', 'gps', 'position', 'precision'],
  layers: [
    { part: 'sight', lines: circle(12, 12, 7) + 'M12 2.6V6.4M12 17.6V21.4M2.6 12H6.4M17.6 12H21.4', w: 1.9 },
    { part: 'dot', shape: circle(12, 12, 1.5), accent: true },
  ],
  motion: [
    M.pop('sight', 0.4, { stiffness: 200, damping: 12, hit: H.land(1, 0.3) }),
    M.spin('sight', 45, { stiffness: 120, damping: 12 }),
    M.pop('dot', -0.9, { stiffness: 320, damping: 10, delay: 0.12, hit: H.at({ pitch: 1.3, gain: 0.6 }) }),
  ],
  sound: { material: 'thud', pitch: 900, gain: 0.8 },
})

/* ---------- route ---------- */
export const route = /*#__PURE__*/ make({
  id: 'route',
  name: 'Route',
  category: 'navigation',
  tags: ['path', 'directions', 'journey', 'trip', 'way'],
  layers: [
    { part: 'path', lines: 'M6 15.6V10.4C6 8.7 7.3 7.4 9 7.4C10.7 7.4 12 8.7 12 10.4V13.6C12 15.3 13.3 16.6 15 16.6C16.7 16.6 18 15.3 18 13.6V8.8', w: 1.9 },
    { part: 'start', shape: circle(6, 18.2, 2), accent: true },
    { part: 'end', shape: ring(18, 6, 2.6, 1), rule: 'evenodd', line: circle(18, 6, 1.75), accent: true },
  ],
  pivots: { path: [6, 18], start: [6, 18.2], end: [18, 8.6] },
  motion: [
    M.pop('start', -0.6, { stiffness: 300, damping: 10, hit: H.start }),
    { part: 'path', prop: 'scaleY', kick: 0.1, stiffness: 220, damping: 9, delay: 0.04 },
    M.fromY('end', -3.5, { stiffness: 220, damping: 10, delay: 0.12 }),
    M.stretchY('end', -0.25, { stiffness: 300, damping: 9, delay: 0.24, hit: H.at({ pitch: 1.3, gain: 0.7 }) }),
  ],
  sound: { material: 'pluck', pitch: 880, gain: 0.7 },
})

/* ---------- map ---------- */
const MAP = roundedPolygon([[3.2, 6.2], [8.8, 4], [15.2, 6.2], [20.8, 4], [20.8, 17.8], [15.2, 20], [8.8, 17.8], [3.2, 20]], 1)

export const map = /*#__PURE__*/ make({
  id: 'map',
  name: 'Map',
  category: 'navigation',
  tags: ['atlas', 'directions', 'travel', 'location', 'explore'],
  layers: [{ part: 'map', shape: MAP, line: scaleAbs(MAP, 0.9, 12, 12), marks: 'M8.8 4.9V17M15.2 7V19.1', mw: 1.6, glint: 'M5 12.4V8.6' }],
  motion: [
    M.stretchX('map', -0.45, { stiffness: 200, damping: 10, hit: H.start }),
    M.swing('map', -5, { stiffness: 150, damping: 7, delay: 0.06 }),
  ],
  sound: { material: 'paper', pitch: 800, gain: 0.8 },
})

/* ---------- signpost ---------- */
const BOARD_R = roundedPolygon([[5.2, 4.8], [16.6, 4.8], [19.6, 7.6], [16.6, 10.4], [5.2, 10.4]], 1.1)
const BOARD_L = roundedPolygon([[16.6, 12.4], [7.4, 12.4], [4.4, 15.2], [7.4, 18], [16.6, 18]], 1.1)

export const signpost = /*#__PURE__*/ make({
  id: 'signpost',
  name: 'Signpost',
  category: 'navigation',
  tags: ['direction', 'sign', 'way', 'crossroads', 'guide'],
  layers: [
    { lines: 'M12 2.6V4.8M12 10.4V12.4M12 18V21.4', w: 2.2 },
    { part: 'top', shape: BOARD_R, glint: 'M6.8 8.6V6.6' },
    { part: 'low', shape: BOARD_L },
  ],
  pivots: { top: [12, 7.6], low: [12, 15.2] },
  motion: [
    M.swing('top', 8, { stiffness: 140, damping: 6, hit: H.ends(2, 0.3) }),
    M.swing('low', -8, { stiffness: 140, damping: 6, delay: 0.08 }),
  ],
  sound: { material: 'wood', pitch: 600, gain: 0.8 },
})

/* ---------- navigation ---------- */
const NAV = roundedPolygon([[12, 3], [19.2, 19.6], [12, 16.2], [4.8, 19.6]], 1.2)

export const navigation = /*#__PURE__*/ make({
  id: 'navigation',
  name: 'Navigation',
  category: 'navigation',
  tags: ['gps', 'heading', 'pointer', 'location', 'direction'],
  layers: [{ part: 'nav', shape: NAV, line: scaleAbs(NAV, 0.86, 12, 13), glint: 'M10.4 7.8L8.6 12' }],
  pivots: { nav: [12, 13] },
  motion: [
    M.swing('nav', 22, { stiffness: 100, damping: 6, hit: H.ends(2, 0.3) }),
    M.hop('nav', -2, { stiffness: 200, damping: 9 }),
  ],
  sound: { material: 'air', pitch: 650, gain: 0.7 },
})

/* ---------- sort ---------- */
const SORT_ARROW = 'M6.6 19.4V4.8M3.4 8L6.6 4.8L9.8 8'
const BAR_Y = [6.4, 12, 17.6]

const sortIcon = (id, name, arrow, lens, dir, tags, sound) =>
  make({
    id,
    name,
    category: 'arrows',
    tags: ['sort', 'order', 'arrange', ...tags],
    layers: [
      { part: 'arrow', lines: arrow, w: 2 },
      ...lens.map((l, i) => ({ part: `b${i + 1}`, lines: `M13 ${BAR_Y[i]}H${n(13 + l)}`, w: 2 })),
    ],
    pivots: { arrow: [6.6, 12], b1: [13, BAR_Y[0]], b2: [13, BAR_Y[1]], b3: [13, BAR_Y[2]] },
    motion: [
      M.hop('arrow', 2.8 * dir, { stiffness: 190, damping: 8, hit: H.start }),
      ...[0, 1, 2].map((i) =>
        M.stretchX(`b${i + 1}`, -0.75, { stiffness: 220, damping: 10, delay: 0.05 + i * 0.06, hit: H.at({ pitch: dir < 0 ? 1.1 + i * 0.14 : 1 - i * 0.1, gain: 0.5 }) })
      ),
    ],
    sound,
  })

export const sortUp = /*#__PURE__*/ sortIcon('sortUp', 'Sort ascending', SORT_ARROW, [2.8, 5.4, 7.6], -1, ['ascending', 'a to z', 'low to high'], { material: 'click', pitch: 1000, gain: 0.7 })
export const sortDown = /*#__PURE__*/ sortIcon('sortDown', 'Sort descending', flipY(SORT_ARROW), [7.6, 5.4, 2.8], 1, ['descending', 'z to a', 'high to low'], { material: 'click', pitch: 840, gain: 0.7 })

/* ---------- more (three dots) ---------- */
const DOT_AT = [5.2, 12, 18.8]

export const moreHorizontal = /*#__PURE__*/ make({
  id: 'moreHorizontal',
  name: 'More horizontal',
  category: 'interface',
  tags: ['ellipsis', 'options', 'menu', 'dots', 'overflow'],
  layers: DOT_AT.map((x, i) => ({ part: `d${i + 1}`, shape: circle(x, 12, 1.9), line: circle(x, 12, 1.1), accent: true })),
  motion: DOT_AT.map((_, i) => M.hop(`d${i + 1}`, -2.8, { stiffness: 220, damping: 8, delay: i * 0.07, hit: H.at({ pitch: 1 + i * 0.15, gain: 0.8 - i * 0.1 }) })),
  sound: { material: 'bubble', pitch: 900, gain: 0.7 },
})

export const moreVertical = /*#__PURE__*/ make({
  id: 'moreVertical',
  name: 'More vertical',
  category: 'interface',
  tags: ['ellipsis', 'options', 'menu', 'dots', 'kebab'],
  layers: DOT_AT.map((y, i) => ({ part: `d${i + 1}`, shape: circle(12, y, 1.9), line: circle(12, y, 1.1), accent: true })),
  pivots: { d1: [12, DOT_AT[0]], d2: [12, DOT_AT[1]], d3: [12, DOT_AT[2]] },
  motion: DOT_AT.flatMap((_, i) => [
    M.pop(`d${i + 1}`, -0.7, { stiffness: 300, damping: 9, delay: i * 0.07, hit: H.at({ pitch: 1 + i * 0.15, gain: 0.8 - i * 0.1 }) }),
    M.nudge(`d${i + 1}`, 1.4, { stiffness: 220, damping: 8, delay: i * 0.07 }),
  ]),
  sound: { material: 'pop', pitch: 1000, gain: 0.7 },
})

/* ---------- window layouts: a frame with things inside ---------- */
const WIN = frame(2.6, 3.6, 18.8, 16.8, 3.2)
const WIN_LINE = roundRect(3.6, 4.6, 16.8, 14.8, 2.6)
const WIN_GLINT = 'M3.6 11.4V7.6'
const win = (o = {}) => ({ part: 'win', shape: WIN, rule: 'evenodd', line: WIN_LINE, glint: WIN_GLINT, ...o })

export const sidebar = /*#__PURE__*/ make({
  id: 'sidebar',
  name: 'Sidebar',
  category: 'layout',
  tags: ['panel', 'drawer', 'navigation', 'layout', 'side menu'],
  layers: [win(), { part: 'panel', shape: roundRect(6.2, 7.2, 3.8, 9.6, 1), line: roundRect(7.1, 8.1, 2, 7.8, 0.7), accent: true }],
  pivots: { panel: [6.2, 12] },
  motion: [
    M.stretchX('panel', -0.85, { stiffness: 190, damping: 11, hit: H.start }),
    M.stretchX('win', 0.05, { stiffness: 280, damping: 10, delay: 0.1, hit: H.at({ pitch: 0.8, gain: 0.5 }) }),
  ],
  sound: { material: 'wood', pitch: 820, gain: 0.7 },
})

export const layout = /*#__PURE__*/ make({
  id: 'layout',
  name: 'Layout',
  category: 'layout',
  tags: ['template', 'page', 'wireframe', 'blocks', 'design'],
  layers: [
    { part: 'head', shape: roundRect(3, 3, 18, 6.6, 2.2), glint: 'M4.8 7.4V6C4.8 5.3 5.2 4.9 5.8 4.8' },
    { part: 'left', shape: roundRect(3, 11.6, 7.4, 9.4, 2.2) },
    { part: 'right', shape: roundRect(12.4, 11.6, 8.6, 9.4, 2.2) },
  ],
  pivots: { head: [12, 6.3], left: [6.7, 16.3], right: [16.7, 16.3] },
  motion: [
    M.fromY('head', -3, { stiffness: 220, damping: 11, hit: H.start }),
    M.fromX('left', -3, { stiffness: 220, damping: 11, delay: 0.07, hit: H.at({ pitch: 1.15, gain: 0.7 }) }),
    M.fromX('right', 3, { stiffness: 220, damping: 11, delay: 0.14, hit: H.at({ pitch: 1.3, gain: 0.6 }) }),
  ],
  sound: { material: 'click', pitch: 900, gain: 0.7 },
})

export const columns = /*#__PURE__*/ make({
  id: 'columns',
  name: 'Columns',
  category: 'layout',
  tags: ['layout', 'split', 'grid', 'vertical', 'panes'],
  layers: [win(), { part: 'c1', lines: 'M9.6 5.6V18.4', w: 1.8 }, { part: 'c2', lines: 'M14.4 5.6V18.4', w: 1.8 }],
  motion: [
    M.nudge('c1', -1.8, { stiffness: 200, damping: 8, hit: H.start }),
    M.nudge('c2', 1.8, { stiffness: 200, damping: 8, delay: 0.07, hit: H.at({ pitch: 1.2, gain: 0.7 }) }),
    M.stretchX('win', 0.06, { stiffness: 260, damping: 9, delay: 0.03 }),
  ],
  sound: { material: 'wood', pitch: 700, gain: 0.7 },
})

export const rows = /*#__PURE__*/ make({
  id: 'rows',
  name: 'Rows',
  category: 'layout',
  tags: ['layout', 'split', 'stack', 'horizontal', 'panes'],
  layers: [win(), { part: 'r1', lines: 'M4.6 9.9H19.4', w: 1.8 }, { part: 'r2', lines: 'M4.6 14.1H19.4', w: 1.8 }],
  motion: [
    M.hop('r1', -1.8, { stiffness: 200, damping: 8, hit: H.start }),
    M.hop('r2', 1.8, { stiffness: 200, damping: 8, delay: 0.07, hit: H.at({ pitch: 0.85, gain: 0.7 }) }),
    M.stretchY('win', 0.06, { stiffness: 260, damping: 9, delay: 0.03 }),
  ],
  sound: { material: 'paper', pitch: 900, gain: 0.7 },
})

const CARDS = [
  [6.4, 8.8],
  [10.5, 4.8],
  [14.6, 6.8],
]

export const kanban = /*#__PURE__*/ make({
  id: 'kanban',
  name: 'Kanban',
  category: 'layout',
  tags: ['board', 'tasks', 'project', 'columns', 'workflow'],
  layers: [
    win(),
    ...CARDS.map(([x, h], i) => ({ part: `k${i + 1}`, shape: roundRect(x, 7.4, 3, h, 1), line: roundRect(x + 0.9, 8.3, 1.2, n(h - 1.8), 0.6), accent: true })),
  ],
  pivots: { k1: [7.9, 7.4], k2: [12, 7.4], k3: [16.1, 7.4] },
  motion: CARDS.map((_, i) => M.stretchY(`k${i + 1}`, -0.7, { stiffness: 220, damping: 10, delay: i * 0.08, hit: H.at({ pitch: 1 + i * 0.13, gain: 0.8 - i * 0.1 }) })),
  sound: { material: 'paper', pitch: 1050, gain: 0.7 },
})

/* ---------- lists ---------- */
const ROW_Y = [6.4, 12, 17.6]

export const list = /*#__PURE__*/ make({
  id: 'list',
  name: 'List',
  category: 'layout',
  tags: ['bullets', 'items', 'todo', 'unordered', 'text'],
  layers: ROW_Y.map((y, i) => ({
    part: `r${i + 1}`,
    shape: circle(4.8, y, 1.5),
    line: circle(4.8, y, 0.6),
    accent: true,
    lines: `M9 ${y}H${i === 2 ? 16 : 19.6}`,
    w: 2,
  })),
  pivots: { r1: [4.8, ROW_Y[0]], r2: [4.8, ROW_Y[1]], r3: [4.8, ROW_Y[2]] },
  motion: ROW_Y.map((_, i) => M.fromX(`r${i + 1}`, -4, { stiffness: 200, damping: 11, delay: i * 0.07, hit: H.at({ pitch: 1 + i * 0.12, gain: 0.8 - i * 0.1 }) })),
  sound: { material: 'click', pitch: 1100, gain: 0.6 },
})

const DIGITS = [
  'M4.5 5.1L5.5 4.6V8.2',
  'M4.1 10.9C4.3 10.4 4.7 10.2 5.2 10.2C5.8 10.2 6.3 10.6 6.3 11.2C6.3 12.2 4.1 12.6 4.1 13.8H6.4',
  'M4.2 16.2C4.4 15.9 4.8 15.8 5.2 15.8C5.8 15.8 6.3 16.1 6.3 16.7C6.3 17.2 5.8 17.5 5.3 17.5C5.9 17.5 6.4 17.9 6.4 18.5C6.4 19.1 5.9 19.4 5.2 19.4C4.8 19.4 4.4 19.3 4.1 19',
]

export const listOrdered = /*#__PURE__*/ make({
  id: 'listOrdered',
  name: 'Numbered list',
  category: 'layout',
  tags: ['numbers', 'ordered', 'steps', 'ranking', 'text'],
  layers: ROW_Y.flatMap((y, i) => [
    { part: `n${i + 1}`, lines: DIGITS[i], w: 1.4 },
    { part: `r${i + 1}`, lines: `M10.4 ${y}H${i === 2 ? 16.4 : 19.8}`, w: 2 },
  ]),
  pivots: { n1: [5.2, ROW_Y[0]], n2: [5.2, ROW_Y[1]], n3: [5.2, ROW_Y[2]], r1: [10.4, ROW_Y[0]], r2: [10.4, ROW_Y[1]], r3: [10.4, ROW_Y[2]] },
  motion: ROW_Y.flatMap((_, i) => [
    M.pop(`n${i + 1}`, -0.6, { stiffness: 300, damping: 10, delay: i * 0.08, hit: H.at({ pitch: 1 + i * 0.12, gain: 0.8 - i * 0.1 }) }),
    M.stretchX(`r${i + 1}`, -0.7, { stiffness: 210, damping: 10, delay: 0.03 + i * 0.08 }),
  ]),
  sound: { material: 'click', pitch: 960, gain: 0.6 },
})

/* ---------- table ---------- */
export const table = /*#__PURE__*/ make({
  id: 'table',
  name: 'Table',
  category: 'layout',
  tags: ['spreadsheet', 'grid', 'data', 'cells', 'database'],
  layers: [
    {
      part: 'win',
      shape: roundRect(2.6, 3.6, 18.8, 16.8, 3.2) + roundRect(4.6, 9.4, 14.8, 9, 1.2),
      rule: 'evenodd',
      line: WIN_LINE + 'M3.6 9.4H20.4',
      glint: 'M4.4 7.6C4.4 6.4 5 5.6 6 5.3',
    },
    { part: 'hline', lines: 'M4.6 13.9H19.4', w: 1.8 },
    { part: 'vline', lines: 'M10.4 9.4V18.4', w: 1.8 },
  ],
  pivots: { win: [12, 12], hline: [4.6, 13.9], vline: [10.4, 9.4] },
  motion: [
    M.pop('win', -0.06, { stiffness: 280, damping: 10, hit: H.start }),
    M.stretchX('hline', -1, { stiffness: 200, damping: 22, delay: 0.06, hit: H.at({ pitch: 1.2, gain: 0.6 }) }),
    M.stretchY('vline', -1, { stiffness: 200, damping: 22, delay: 0.12, hit: H.at({ pitch: 1.35, gain: 0.5 }) }),
  ],
  sound: { material: 'wood', pitch: 560, gain: 0.8 },
})

/* ---------- dashboard (gauge) ---------- */
const G = [12, 13.4]
const gp = (deg, r) => pt(onCircle(deg, r, ...G))
const GAUGE = `M${gp(160, 9)}A9 9 0 1 1 ${gp(20, 9)}A1.2 1.2 0 0 1 ${gp(20, 6.6)}A6.6 6.6 0 1 0 ${gp(160, 6.6)}A1.2 1.2 0 0 1 ${gp(160, 9)}Z`
const needleTip = onCircle(300, 6.4, ...G)
const needleBase = (s) => onCircle(300 + 90 * s, 1.35, ...G)

export const dashboard = /*#__PURE__*/ make({
  id: 'dashboard',
  name: 'Dashboard',
  category: 'layout',
  tags: ['gauge', 'speed', 'meter', 'performance', 'overview'],
  layers: [
    { part: 'gauge', shape: GAUGE, line: `M${gp(160, 7.8)}A7.8 7.8 0 1 1 ${gp(20, 7.8)}`, glint: `M${gp(196, 7.8)}A7.8 7.8 0 0 1 ${gp(228, 7.8)}` },
    { part: 'needle', shape: roundedPolygon([needleTip, needleBase(1), needleBase(-1)], 0.5), accent: true },
    { shape: circle(...G, 1.8), accent: true },
  ],
  pivots: { gauge: G, needle: G },
  motion: [
    M.spin('needle', -150, { stiffness: 80, damping: 5, hit: H.ends(3, 0.3) }),
    M.pop('gauge', -0.06, { stiffness: 260, damping: 10 }),
  ],
  sound: { material: 'tin', pitch: 1000, gain: 0.6 },
})

/* ---------- toggle ---------- */
export const toggle = /*#__PURE__*/ make({
  id: 'toggle',
  name: 'Toggle',
  category: 'interface',
  tags: ['switch', 'on', 'off', 'enable', 'setting'],
  layers: [
    {
      part: 'track',
      shape: roundRect(1.8, 6.2, 20.4, 11.6, 5.8) + roundRect(3.8, 8.2, 16.4, 7.6, 3.8),
      rule: 'evenodd',
      line: roundRect(2.8, 7.2, 18.4, 9.6, 4.8),
      glint: 'M2.8 12A4.8 4.8 0 0 1 4.85 8.07',
    },
    { part: 'knob', shape: circle(16.4, 12, 2.6), line: circle(16.4, 12, 2), accent: true },
  ],
  pivots: { track: [12, 12], knob: [16.4, 12] },
  motion: [
    M.fromX('knob', -8.8, { stiffness: 140, damping: 11, hit: H.land(1, 0.3) }),
    { part: 'knob', prop: 'scaleX', from: 0.35, stiffness: 220, damping: 12 },
    M.stretchX('track', 0.05, { stiffness: 300, damping: 10, delay: 0.14 }),
  ],
  sound: { material: 'latch', pitch: 1100, gain: 0.7 },
})

export const setF = [
  arrowUp,
  arrowDown,
  arrowLeft,
  arrowRight,
  arrowUpRight,
  arrowDownLeft,
  chevronUp,
  chevronDown,
  chevronLeft,
  chevronRight,
  chevronsLeft,
  chevronsRight,
  undo,
  redo,
  rotateCcw,
  rotateCw,
  shuffle,
  repeat,
  swap,
  expand,
  shrink,
  move,
  externalLink,
  logIn,
  logOut,
  target,
  crosshair,
  route,
  map,
  signpost,
  navigation,
  sortUp,
  sortDown,
  moreHorizontal,
  moreVertical,
  sidebar,
  layout,
  columns,
  rows,
  kanban,
  list,
  listOrdered,
  table,
  dashboard,
  toggle,
]
