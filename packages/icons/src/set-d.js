/* Set D: media and devices. Built with the icon factory (see _make.js). */
import { make, M, H } from './_make.js'
import { circle, roundRect, roundedPolygon, scaleAbs } from './_kit.js'

const n = (v) => +v.toFixed(2)
const rad = (deg) => (deg * Math.PI) / 180
/** Rotates a point about (cx, cy). */
const rot = ([x, y], deg, cx = 12, cy = 12) => {
  const a = rad(deg)
  return [n(cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a)), n(cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a))]
}
/** A point on a circle; 0° points right, -90° up. */
const P = (cx, cy, r, deg) => `${n(cx + r * Math.cos(rad(deg)))} ${n(cy + r * Math.sin(rad(deg)))}`
/** An open arc, clockwise from a0 to a1. */
const arcLine = (cx, cy, r, a0, a1) => `M${P(cx, cy, r, a0)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${P(cx, cy, r, a1)}`
/** A filled arc band with round ends, clockwise from a0 to a1, thickness t. */
const arcBand = (cx, cy, r, t, a0, a1) => {
  const ro = n(r + t / 2)
  const ri = n(r - t / 2)
  const h = n(t / 2)
  const big = a1 - a0 > 180 ? 1 : 0
  return (
    `M${P(cx, cy, ro, a0)}A${ro} ${ro} 0 ${big} 1 ${P(cx, cy, ro, a1)}A${h} ${h} 0 0 1 ${P(cx, cy, ri, a1)}` +
    `A${ri} ${ri} 0 ${big} 0 ${P(cx, cy, ri, a0)}A${h} ${h} 0 0 1 ${P(cx, cy, ro, a0)}Z`
  )
}
/** An ellipse tilted by deg. */
const tiltEllipse = (cx, cy, rx, ry, deg) => {
  const a = P(cx, cy, rx, deg)
  const b = P(cx, cy, rx, deg + 180)
  return `M${a}A${rx} ${ry} ${deg} 1 1 ${b}A${rx} ${ry} ${deg} 1 1 ${a}Z`
}
/** A channel that only makes a sound (a tick) at `delay`. */
const tick = (part, delay, pitch = 1, gain = 1) => ({ part, prop: 'x', stiffness: 300, damping: 20, delay, hit: H.at({ pitch, gain }) })
/** Fade a resting-visible layer in from nothing at `delay`. */
const fadeIn = (part, delay, o = {}) => ({ part, prop: 'opacity', from: -1, stiffness: 220, damping: 22, delay, clamp: [0, 1], ...o })

/* ---------- palette ---------- */
const PALETTE =
  'M12 2.5C6.8 2.5 2.5 6.6 2.5 11.8C2.5 17 6.6 21.5 11.6 21.5C13.2 21.5 14 20.6 14 19.4C14 18.6 13.6 18.1 13.6 17.3' +
  'C13.6 16.2 14.4 15.4 15.6 15.4H17.6C19.9 15.4 21.5 13.7 21.5 11.4C21.5 6.4 17.3 2.5 12 2.5Z'

export const palette = /*#__PURE__*/ make({
  id: 'palette',
  name: 'Palette',
  category: 'media',
  tags: ['paint', 'color', 'art', 'design', 'theme'],
  root: 'palette',
  layers: [
    {
      part: 'board',
      shape: PALETTE,
      line: scaleAbs(PALETTE, 0.9, 12, 12),
      dots: circle(7.2, 12.6, 1.5) + circle(9.2, 7.8, 1.5) + circle(14.2, 6.6, 1.5) + circle(17.6, 9.8, 1.5),
      glint: 'M4.5 11C4.8 9.2 5.6 7.7 6.9 6.5',
    },
  ],
  pivots: { palette: [12, 14], board: [12, 12] },
  motion: [
    M.swing('palette', -11, { stiffness: 110, damping: 6, hit: H.ends(2, 0.35) }),
    M.pop('board', -0.08, { stiffness: 260, damping: 10 }),
  ],
  sound: { material: 'drip', pitch: 640, gain: 0.75 },
})

/* ---------- image ---------- */
const FRAME = roundRect(2.5, 4, 19, 16, 3.4) + roundRect(4.5, 6, 15, 12, 1.6)
const HILLS = roundedPolygon([[4.4, 18.6], [10.2, 11.4], [13.3, 14.8], [15.3, 12.8], [19.6, 18.6]], 1)

export const image = /*#__PURE__*/ make({
  id: 'image',
  name: 'Image',
  category: 'media',
  tags: ['photo', 'picture', 'gallery', 'media', 'landscape'],
  root: 'image',
  layers: [
    { part: 'frame', shape: FRAME, rule: 'evenodd', line: roundRect(3.4, 4.9, 17.2, 14.2, 2.6), glint: 'M3.5 10.2V8.4C3.5 7 4.1 5.8 5.4 5.1' },
    { part: 'hills', shape: HILLS, line: 'M5.2 17.8L10.2 11.8L13.3 15.2L15.3 13.2L18.8 17.6', accent: true },
    { part: 'sun', shape: circle(15.9, 9, 1.6), line: circle(15.9, 9, 1), accent: true },
  ],
  pivots: { image: [12, 12], hills: [12, 18.4], sun: [15.9, 9] },
  motion: [
    M.pop('image', -0.06, { stiffness: 240, damping: 10 }),
    M.stretchY('hills', -0.85, { stiffness: 200, damping: 11, hit: H.at({ pitch: 1 }) }),
    fadeIn('sun', 0.12),
    M.fromY('sun', 3, { delay: 0.12, stiffness: 180, damping: 9 }),
    M.pop('sun', -0.5, { delay: 0.12, stiffness: 260, damping: 9, hit: H.at({ pitch: 1.33, gain: 0.8 }) }),
  ],
  sound: { material: 'pop', pitch: 760, gain: 0.75 },
})

/* ---------- video ---------- */
export const video = /*#__PURE__*/ make({
  id: 'video',
  name: 'Video',
  category: 'media',
  tags: ['camera', 'record', 'movie', 'film', 'call'],
  root: 'video',
  layers: [
    { part: 'body', shape: roundRect(2.5, 6, 13.6, 12, 3), marks: circle(9.3, 12, 2), mw: 1.2, glint: 'M4 11V9.4C4 8.4 4.5 7.7 5.4 7.4' },
    { part: 'lens', shape: roundedPolygon([[17.3, 10.3], [21.5, 7.9], [21.5, 16.1], [17.3, 13.7]], 1) },
    { part: 'rec', shape: circle(9.3, 12, 1.1), line: circle(9.3, 12, 0.3), accent: true },
  ],
  pivots: { video: [12, 18], lens: [17.3, 12], rec: [9.3, 12] },
  motion: [
    M.hop('video', -1.6, { stiffness: 160, damping: 9 }),
    M.pop('rec', 0.9, { stiffness: 150, damping: 6, hit: H.at({ pitch: 1 }) }),
    M.stretchX('lens', -0.35, { stiffness: 240, damping: 8, delay: 0.06 }),
    tick('rec', 0.32, 1, 0.5),
  ],
  sound: { material: 'blip', pitch: 640, gain: 0.7 },
})

/* ---------- music ---------- */
export const music = /*#__PURE__*/ make({
  id: 'music',
  name: 'Music',
  category: 'media',
  tags: ['song', 'audio', 'note', 'sound', 'playlist'],
  root: 'music',
  layers: [
    { part: 'n1', shape: tiltEllipse(6.7, 17.9, 3, 2.3, -22), glint: 'M5.1 17.6C5.3 16.9 5.8 16.4 6.5 16.2' },
    { part: 'n2', shape: tiltEllipse(16.7, 15.9, 3, 2.3, -22), glint: 'M15.1 15.6C15.3 14.9 15.8 14.4 16.5 14.2' },
    { lines: 'M9.4 17.3V6.1L19.4 4.1V15.3', w: 2 },
  ],
  pivots: { music: [12, 20], n1: [6.7, 17.9], n2: [16.7, 15.9] },
  motion: [
    M.hop('music', -2.2, { stiffness: 110, damping: 7 }),
    M.swing('music', 5, { stiffness: 120, damping: 7 }),
    M.pop('n1', 0.3, { stiffness: 300, damping: 9, hit: H.at({ pitch: 1 }) }),
    M.pop('n2', 0.3, { stiffness: 300, damping: 9, delay: 0.14, hit: H.at({ pitch: 1.335 }) }),
  ],
  sound: { material: 'pluck', pitch: 520, gain: 0.8 },
})

/* ---------- headphones ---------- */
export const headphones = /*#__PURE__*/ make({
  id: 'headphones',
  name: 'Headphones',
  category: 'media',
  tags: ['audio', 'listen', 'music', 'support', 'podcast'],
  root: 'phones',
  layers: [
    { part: 'band', lines: 'M5.1 11.7C5.1 7.9 8.2 4.8 12 4.8C15.8 4.8 18.9 7.9 18.9 11.7', w: 2 },
    { part: 'left', shape: roundRect(2.6, 12.6, 5, 8, 2.2), glint: 'M3.9 15.4V14.5C3.9 14 4.2 13.7 4.6 13.6' },
    { part: 'right', shape: roundRect(16.4, 12.6, 5, 8, 2.2) },
  ],
  pivots: { phones: [12, 13], left: [5.1, 16.6], right: [18.9, 16.6] },
  motion: [
    { part: 'phones', prop: 'scaleX', kick: -0.16, stiffness: 260, damping: 7, hit: H.at({ pitch: 1 }) },
    { part: 'phones', prop: 'scaleY', kick: 0.05, stiffness: 260, damping: 8 },
    M.pop('left', 0.12, { stiffness: 300, damping: 9, delay: 0.03 }),
    M.pop('right', 0.12, { stiffness: 300, damping: 9, delay: 0.03 }),
  ],
  sound: { material: 'thud', pitch: 440, gain: 0.8 },
})

/* ---------- mic ---------- */
export const mic = /*#__PURE__*/ make({
  id: 'mic',
  name: 'Microphone',
  category: 'media',
  tags: ['voice', 'record', 'audio', 'speak', 'podcast'],
  root: 'mic',
  layers: [
    { lines: 'M5.6 10.6V11C5.6 14.5 8.5 17.4 12 17.4C15.5 17.4 18.4 14.5 18.4 11V10.6M12 17.4V20.8M8.8 20.8H15.2', w: 1.8 },
    {
      part: 'head',
      shape: roundRect(8.5, 2.4, 7, 11.6, 3.5),
      marks: 'M10.6 8.2H13.4M10.6 11H13.4',
      mw: 1.3,
      glint: 'M10.1 6.4C10.1 5.5 10.6 4.8 11.3 4.4',
    },
  ],
  pivots: { mic: [12, 21], head: [12, 8] },
  motion: [
    M.hop('head', -2.2, { stiffness: 150, damping: 7, hit: H.at({ pitch: 1 }) }),
    M.swing('mic', 5, { stiffness: 120, damping: 7, delay: 0.04 }),
  ],
  sound: { material: 'air', pitch: 480, gain: 0.75 },
})

/* ---------- volume ---------- */
const SPEAKER = roundedPolygon([[2.8, 9], [6.6, 9], [11.6, 4.6], [11.6, 19.4], [6.6, 15], [2.8, 15]], 1.3)

export const volume = /*#__PURE__*/ make({
  id: 'volume',
  name: 'Volume',
  category: 'media',
  tags: ['sound', 'speaker', 'audio', 'loud', 'unmute'],
  layers: [
    { part: 'spk', shape: SPEAKER, glint: 'M8.2 9.6L9.9 8.1' },
    { part: 'w1', lines: 'M15 9.4C15.7 10.1 16.1 11 16.1 12C16.1 13 15.7 13.9 15 14.6', w: 2 },
    { part: 'w2', lines: 'M17.8 6.6C19.2 8 20 9.9 20 12C20 14.1 19.2 16 17.8 17.4', w: 2 },
  ],
  pivots: { spk: [7, 12], w1: [14, 12], w2: [14, 12] },
  motion: [
    M.pop('spk', 0.14, { stiffness: 320, damping: 9, hit: H.at({ pitch: 1 }) }),
    fadeIn('w1', 0.1, { hit: H.at({ pitch: 1.26, gain: 0.8 }) }),
    M.fromX('w1', -1.6, { delay: 0.1, stiffness: 220, damping: 10 }),
    fadeIn('w2', 0.22, { hit: H.at({ pitch: 1.5, gain: 0.7 }) }),
    M.fromX('w2', -1.6, { delay: 0.22, stiffness: 220, damping: 10 }),
  ],
  sound: { material: 'pop', pitch: 480, gain: 0.8 },
})

/* ---------- play ---------- */
const PLAY = roundedPolygon([[6.4, 3.6], [20, 12], [6.4, 20.4]], 2.6)

export const play = /*#__PURE__*/ make({
  id: 'play',
  name: 'Play',
  category: 'media',
  tags: ['start', 'video', 'media', 'resume', 'run'],
  layers: [{ part: 'tri', shape: PLAY, line: scaleAbs(PLAY, 0.88, 11, 12), glint: 'M8.5 10.2V7.6C8.5 7.1 8.9 6.9 9.3 7.1' }],
  pivots: { tri: [7, 12] },
  motion: [
    M.nudge('tri', 2.4, { stiffness: 220, damping: 9, hit: H.at({ pitch: 1 }) }),
    M.stretchX('tri', -0.18, { stiffness: 300, damping: 10 }),
  ],
  sound: { material: 'click', pitch: 820, gain: 0.8 },
})

/* ---------- pause ---------- */
export const pause = /*#__PURE__*/ make({
  id: 'pause',
  name: 'Pause',
  category: 'media',
  tags: ['stop', 'hold', 'media', 'wait', 'break'],
  layers: [
    { part: 'a', shape: roundRect(5.6, 3.6, 4.6, 16.8, 2), glint: 'M7 9.4V6.4C7 5.9 7.2 5.5 7.6 5.3' },
    { part: 'b', shape: roundRect(13.8, 3.6, 4.6, 16.8, 2) },
  ],
  pivots: { a: [7.9, 20.4], b: [16.1, 20.4] },
  motion: [
    M.stretchY('a', -0.28, { stiffness: 280, damping: 10, hit: H.at({ pitch: 1 }) }),
    M.stretchY('b', -0.28, { stiffness: 280, damping: 10, delay: 0.12, hit: H.at({ pitch: 0.89, gain: 0.85 }) }),
  ],
  sound: { material: 'wood', pitch: 720, gain: 0.8 },
})

/* ---------- phone ---------- */
const HANDSET_LOCAL = [[8.2, 2.6], [14.8, 2.6], [14.8, 7.4], [11.6, 7.4], [11.6, 16.6], [14.8, 16.6], [14.8, 21.4], [8.2, 21.4], [6.6, 12]]
const HANDSET_PTS = (() => {
  const r = HANDSET_LOCAL.map((p) => rot(p, -45))
  const xs = r.map((p) => p[0])
  const ys = r.map((p) => p[1])
  const dx = 12 - (Math.min(...xs) + Math.max(...xs)) / 2 - 0.4
  const dy = 12 - (Math.min(...ys) + Math.max(...ys)) / 2 + 0.4
  return r.map(([x, y]) => [n(x + dx), n(y + dy)])
})()
const HANDSET = roundedPolygon(HANDSET_PTS, 1.7)

export const phone = /*#__PURE__*/ make({
  id: 'phone',
  name: 'Phone',
  category: 'devices',
  tags: ['call', 'ring', 'contact', 'support', 'telephone'],
  root: 'phone',
  layers: [
    { part: 'waves', lines: 'M14.4 4.6C16.6 5 18.6 7 19 9.2M13.6 1.9C17.6 2.3 21.4 6 21.9 10', w: 1.8, hidden: true },
    { part: 'handset', shape: HANDSET, line: roundedPolygon(HANDSET_PTS.map(([x, y]) => [n(11.6 + (x - 11.6) * 0.9), n(12.4 + (y - 12.4) * 0.9)]), 1.4) },
  ],
  pivots: { phone: [12, 12], waves: [16, 8] },
  motion: [
    { part: 'phone', prop: 'rotate', kick: 9, stiffness: 700, damping: 7, hit: H.ends(5, 0.35) },
    M.flash('waves', { delay: 0.04 }),
    M.pop('waves', -0.4, { delay: 0.04, stiffness: 240 }),
  ],
  sound: { material: 'metal', pitch: 1250, gain: 0.6 },
})

/* ---------- mail ---------- */
const ENVELOPE = roundRect(2.4, 5, 19.2, 14, 3)

export const mail = /*#__PURE__*/ make({
  id: 'mail',
  name: 'Mail',
  category: 'communication',
  tags: ['email', 'message', 'inbox', 'letter', 'send'],
  root: 'mail',
  layers: [
    {
      part: 'env',
      shape: ENVELOPE,
      line: roundRect(3.3, 5.9, 17.4, 12.2, 2.3),
      marks: 'M6.4 9.4L11 12.6C11.6 13 12.4 13 13 12.6L17.6 9.4',
      mw: 1.6,
      glint: 'M4.4 11V9.2C4.4 8.3 4.9 7.6 5.7 7.4',
    },
  ],
  pivots: { mail: [12, 19], env: [12, 19] },
  motion: [
    M.hop('mail', -3.2, { stiffness: 140, damping: 9, hit: H.land(1, 0.4) }),
    M.swing('mail', -6, { stiffness: 130, damping: 7 }),
    { part: 'env', prop: 'scaleY', kick: -0.1, stiffness: 300, damping: 9, delay: 0.22 },
  ],
  sound: { material: 'paper', pitch: 820, gain: 0.8 },
})

/* ---------- wifi ---------- */
const WC = [12, 17.8]

export const wifi = /*#__PURE__*/ make({
  id: 'wifi',
  name: 'Wi-Fi',
  category: 'devices',
  tags: ['wireless', 'signal', 'internet', 'network', 'connection'],
  layers: [
    { part: 'dot', shape: circle(WC[0], WC[1], 1.8), accent: true },
    { part: 'a1', shape: arcBand(WC[0], WC[1], 4.2, 2.4, -135, -45), line: arcLine(WC[0], WC[1], 4.2, -135, -45) },
    { part: 'a2', shape: arcBand(WC[0], WC[1], 8, 2.4, -135, -45), line: arcLine(WC[0], WC[1], 8, -135, -45) },
    {
      part: 'a3',
      shape: arcBand(WC[0], WC[1], 11.8, 2.4, -135, -45),
      line: arcLine(WC[0], WC[1], 11.8, -135, -45),
      glint: arcLine(WC[0], WC[1], 12.2, -126, -110),
    },
  ],
  pivots: { dot: WC, a1: WC, a2: WC, a3: WC },
  motion: [
    M.pop('dot', 0.4, { stiffness: 320, damping: 9, hit: H.at({ pitch: 1 }) }),
    fadeIn('a1', 0.08, { hit: H.at({ pitch: 1.19, gain: 0.85 }) }),
    M.pop('a1', -0.2, { delay: 0.08, stiffness: 260, damping: 10 }),
    fadeIn('a2', 0.17, { hit: H.at({ pitch: 1.41, gain: 0.75 }) }),
    M.pop('a2', -0.15, { delay: 0.17, stiffness: 260, damping: 10 }),
    fadeIn('a3', 0.26, { hit: H.at({ pitch: 1.68, gain: 0.65 }) }),
    M.pop('a3', -0.1, { delay: 0.26, stiffness: 260, damping: 10 }),
  ],
  sound: { material: 'blip', pitch: 880, gain: 0.6 },
})

/* ---------- battery ---------- */
const CASE = roundRect(2.4, 6.6, 16.8, 10.8, 3) + roundRect(4.4, 8.6, 12.8, 6.8, 1.4) + roundRect(20, 9.8, 1.8, 4.4, 0.9)

export const battery = /*#__PURE__*/ make({
  id: 'battery',
  name: 'Battery',
  category: 'devices',
  tags: ['power', 'charge', 'energy', 'level', 'status'],
  layers: [
    { part: 'case', shape: CASE, rule: 'evenodd', line: roundRect(3.3, 7.5, 15, 9, 2.3) + 'M21 10.8V13.2', glint: 'M3.4 11V9.8C3.4 8.7 4 7.9 5 7.6' },
    { part: 'level', shape: roundRect(5.8, 10, 8, 4, 0.9), line: roundRect(6.3, 10.5, 7, 3, 0.5), accent: true },
  ],
  pivots: { case: [12, 12], level: [5.8, 12] },
  motion: [
    { part: 'level', prop: 'scaleX', from: -0.88, stiffness: 70, damping: 13, hit: H.at({ pitch: 1, gain: 0.7 }) },
    tick('case', 0.12, 1.12, 0.6),
    tick('case', 0.24, 1.26, 0.7),
    tick('case', 0.36, 1.5, 0.9),
    M.pop('case', 0.06, { stiffness: 300, damping: 10, delay: 0.36 }),
  ],
  sound: { material: 'blip', pitch: 560, gain: 0.6 },
})

/* ---------- power ---------- */
export const power = /*#__PURE__*/ make({
  id: 'power',
  name: 'Power',
  category: 'devices',
  tags: ['on', 'off', 'shutdown', 'start', 'switch'],
  root: 'power',
  layers: [
    { part: 'ring', shape: arcBand(12, 13, 7, 2.6, -55, 235), line: arcLine(12, 13, 7, -55, 235), glint: arcLine(12, 13, 7.4, -165, -135) },
    { part: 'stem', shape: roundRect(10.7, 2.4, 2.6, 10, 1.3), line: 'M12 3.5V11.3', accent: true },
  ],
  pivots: { power: [12, 13], stem: [12, 7] },
  motion: [
    M.pop('power', -0.22, { stiffness: 320, damping: 10, hit: H.at({ pitch: 1 }) }),
    M.fromY('stem', -2.6, { stiffness: 260, damping: 11, hit: H.land(1, 0.4) }),
  ],
  sound: { material: 'zap', pitch: 780, gain: 0.65 },
})

/* ---------- plug ---------- */
const PLUG_BODY = roundedPolygon([[6, 8], [18, 8], [18, 11.4], [14.4, 16.4], [9.6, 16.4], [6, 11.4]], 1.6)

export const plug = /*#__PURE__*/ make({
  id: 'plug',
  name: 'Plug',
  category: 'devices',
  tags: ['power', 'connect', 'electric', 'integration', 'plugin'],
  root: 'plug',
  layers: [
    { lines: 'M9.4 6.9V3.4M14.6 6.9V3.4', w: 2.2 },
    { part: 'body', shape: PLUG_BODY, glint: 'M7.6 11.6V10.2C7.6 9.8 7.9 9.6 8.3 9.6' },
    { lines: 'M12 17.3V17.8C12 19.5 13.3 20.8 15 20.8H18.4', w: 1.8 },
  ],
  pivots: { plug: [12, 12], body: [12, 12] },
  motion: [
    M.fromY('plug', 2.8, { stiffness: 260, damping: 13, hit: H.land(1, 0.5) }),
    { part: 'body', prop: 'scaleY', kick: -0.08, stiffness: 400, damping: 12, delay: 0.1 },
    tick('body', 0.15, 1.3, 0.6),
  ],
  sound: { material: 'latch', pitch: 640, gain: 0.8 },
})

/* ---------- bulb ---------- */
const BULB =
  'M12 5.7C9.1 5.7 6.7 8.1 6.7 11C6.7 12.8 7.6 14.4 9 15.3C9.4 15.6 9.6 16 9.6 16.5V17.2H14.4V16.5' +
  'C14.4 16 14.6 15.6 15 15.3C16.4 14.4 17.3 12.8 17.3 11C17.3 8.1 14.9 5.7 12 5.7Z'
const BULB_RAYS = [-90, -45, -135, 0, 180].map((d) => `M${P(12, 11, 7.6, d)}L${P(12, 11, 9.1, d)}`).join('')

export const bulb = /*#__PURE__*/ make({
  id: 'bulb',
  name: 'Bulb',
  category: 'devices',
  tags: ['idea', 'light', 'tip', 'hint', 'creative'],
  layers: [
    { part: 'rays', lines: BULB_RAYS, w: 1.8 },
    { part: 'base', shape: roundRect(9.4, 18, 5.2, 1.7, 0.85) + roundRect(10.4, 20.3, 3.2, 1.5, 0.75), accent: true },
    { part: 'glass', shape: BULB, glint: 'M8.7 11C8.9 9.5 9.9 8.3 11.3 7.9' },
  ],
  pivots: { rays: [12, 11], glass: [12, 17], base: [12, 19] },
  motion: [
    M.pop('glass', 0.12, { stiffness: 300, damping: 9 }),
    fadeIn('rays', 0.1, { stiffness: 260, damping: 18 }),
    M.pop('rays', -0.35, { delay: 0.1, stiffness: 240, damping: 9, hit: H.at({ pitch: 1 }) }),
    M.hop('base', 0.8, { stiffness: 300, damping: 10 }),
  ],
  sound: { material: 'chime', pitch: 1080, gain: 0.6 },
})

/* ---------- monitor ---------- */
export const monitor = /*#__PURE__*/ make({
  id: 'monitor',
  name: 'Monitor',
  category: 'devices',
  tags: ['screen', 'desktop', 'display', 'computer', 'pc'],
  layers: [
    { lines: 'M12 17.2V20.2M8.2 20.6H15.8', w: 2 },
    { part: 'scr', shape: roundRect(2.4, 3.4, 19.2, 12.8, 2.6), line: roundRect(3.3, 4.3, 17.4, 11, 2), glint: 'M4.6 9V7.6C4.6 6.7 5.1 6.1 5.9 5.9' },
  ],
  pivots: { scr: [12, 9.8] },
  motion: [
    { part: 'scr', prop: 'scaleY', from: -0.9, stiffness: 240, damping: 14, hit: H.at({ pitch: 1 }) },
    { part: 'scr', prop: 'scaleX', from: -0.12, stiffness: 240, damping: 12 },
    tick('scr', 0.14, 1.5, 0.6),
  ],
  sound: { material: 'blip', pitch: 700, gain: 0.6 },
})

/* ---------- laptop ---------- */
export const laptop = /*#__PURE__*/ make({
  id: 'laptop',
  name: 'Laptop',
  category: 'devices',
  tags: ['computer', 'notebook', 'work', 'device', 'macbook'],
  layers: [
    { part: 'deck', shape: roundRect(2.2, 16.8, 19.6, 2.8, 1.4), line: 'M3 18.2H21' },
    { part: 'lid', shape: roundRect(4.2, 4.4, 15.6, 11, 2.2), line: roundRect(5, 5.2, 14, 9.4, 1.6), glint: 'M6 8.6V7.6C6 6.8 6.5 6.2 7.3 6.1' },
  ],
  pivots: { lid: [12, 15.4], deck: [12, 18.2] },
  motion: [
    { part: 'lid', prop: 'scaleY', from: -0.85, stiffness: 120, damping: 9, hit: H.at({ pitch: 0.9, gain: 0.6 }) },
    tick('lid', 0.16, 1.2),
    M.stretchX('deck', 0.06, { stiffness: 300, damping: 10, delay: 0.16 }),
  ],
  sound: { material: 'click', pitch: 540, gain: 0.8 },
})

/* ---------- smartphone ---------- */
export const smartphone = /*#__PURE__*/ make({
  id: 'smartphone',
  name: 'Smartphone',
  category: 'devices',
  tags: ['mobile', 'phone', 'cell', 'device', 'vibrate'],
  root: 'device',
  layers: [
    { part: 'buzz', lines: 'M3 9.4V14.6M21 9.4V14.6', w: 1.8, hidden: true },
    {
      part: 'body',
      shape: roundRect(5.8, 2.4, 12.4, 19.2, 3.2),
      line: roundRect(6.7, 3.3, 10.6, 17.4, 2.5),
      marks: 'M10.2 5.9H13.8',
      mw: 1.5,
      glint: 'M7.7 9.4V7C7.7 6.2 8.1 5.5 8.8 5.2',
    },
  ],
  pivots: { device: [12, 12], body: [12, 12], buzz: [12, 12] },
  motion: [
    M.nudge('body', 0.9, { stiffness: 1100, damping: 7, hit: H.ends(6, 0.35) }),
    { part: 'body', prop: 'rotate', kick: 3, stiffness: 900, damping: 8 },
    M.flash('buzz', { stiffness: 60 }),
    M.pop('buzz', -0.3, { stiffness: 300, damping: 10 }),
  ],
  sound: { material: 'thud', pitch: 320, gain: 0.75 },
})

/* ---------- watch ---------- */
const watchBody = (k) => {
  const s = (x, y) => `${n(12 + (x - 12) * k)} ${n(12 + (y - 12) * k)}`
  const r = n(6.4 * k)
  return (
    `M${s(9.4, 6.15)}L${s(9.7, 3.6)}Q${s(9.8, 2.6)} ${s(10.8, 2.6)}L${s(13.2, 2.6)}Q${s(14.2, 2.6)} ${s(14.3, 3.6)}L${s(14.6, 6.15)}` +
    `A${r} ${r} 0 0 1 ${s(14.6, 17.85)}L${s(14.3, 20.4)}Q${s(14.2, 21.4)} ${s(13.2, 21.4)}L${s(10.8, 21.4)}Q${s(9.8, 21.4)} ${s(9.7, 20.4)}` +
    `L${s(9.4, 17.85)}A${r} ${r} 0 0 1 ${s(9.4, 6.15)}Z`
  )
}

export const watch = /*#__PURE__*/ make({
  id: 'watch',
  name: 'Watch',
  category: 'devices',
  tags: ['time', 'clock', 'wearable', 'smartwatch', 'fitness'],
  root: 'watch',
  layers: [
    { part: 'case', shape: watchBody(1) + circle(12, 12, 4.4), rule: 'evenodd', line: watchBody(0.92), glint: arcLine(12, 12, 5.4, -165, -120) },
    { part: 'hands', lines: 'M12 12V8.9M12 12L13.9 13.1', w: 1.6 },
  ],
  pivots: { watch: [12, 12], hands: [12, 12] },
  motion: [
    M.spin('hands', -120, { stiffness: 70, damping: 7, hit: H.ends(3, 0.3) }),
    M.swing('watch', 5, { stiffness: 140, damping: 8 }),
  ],
  sound: { material: 'tin', pitch: 1400, gain: 0.55 },
})

/* ---------- keyboard ---------- */
const KB = roundRect(2, 5.6, 20, 12.8, 3) + roundRect(4, 7.6, 16, 8.8, 1.5)

export const keyboard = /*#__PURE__*/ make({
  id: 'keyboard',
  name: 'Keyboard',
  category: 'devices',
  tags: ['type', 'input', 'keys', 'shortcut', 'computer'],
  layers: [
    { part: 'case', shape: KB, rule: 'evenodd', line: roundRect(2.9, 6.5, 18.2, 11, 2.3), glint: 'M3.1 10.6V9C3.1 7.8 3.8 6.9 4.9 6.7' },
    { part: 'ka', lines: 'M6.4 10.4h0M12 10.4h0M17.6 10.4h0', w: 1.9 },
    { part: 'kb', lines: 'M9.2 10.4h0M14.8 10.4h0', w: 1.9 },
    { part: 'space', lines: 'M8.6 13.7H15.4', w: 1.9 },
  ],
  pivots: { ka: [12, 10.4], kb: [12, 10.4], space: [12, 13.7] },
  motion: [
    M.hop('ka', 1, { stiffness: 420, damping: 14, hit: H.at({ pitch: 1 }) }),
    M.hop('kb', 1, { stiffness: 420, damping: 14, delay: 0.09, hit: H.at({ pitch: 1.12, gain: 0.85 }) }),
    M.hop('space', 1, { stiffness: 380, damping: 13, delay: 0.2, hit: H.at({ pitch: 0.8 }) }),
    { part: 'space', prop: 'scaleX', kick: -0.1, stiffness: 400, damping: 12, delay: 0.2 },
  ],
  sound: { material: 'click', pitch: 1000, gain: 0.75 },
})

/* ---------- printer ---------- */
export const printer = /*#__PURE__*/ make({
  id: 'printer',
  name: 'Printer',
  category: 'devices',
  tags: ['print', 'document', 'office', 'paper', 'output'],
  root: 'printer',
  layers: [
    { part: 'tray', shape: roundRect(6.6, 3.4, 10.8, 4, 1.1) },
    { part: 'body', shape: roundRect(2.4, 8, 19.2, 9, 2.6), marks: 'M6.8 13.8H17.2', dots: circle(18, 10.8, 0.9), glint: 'M3.8 13V11.2C3.8 10.2 4.4 9.5 5.4 9.4' },
    {
      part: 'paper',
      shape: 'M7 16.2H17V20.2C17 20.8 16.6 21.2 16 21.2H8C7.4 21.2 7 20.8 7 20.2Z',
      line: 'M7.4 17.6V20.2C7.4 20.6 7.6 20.8 8 20.8H16C16.4 20.8 16.6 20.6 16.6 20.2V17.6',
      marks: 'M9.6 18.8H14.4',
      mw: 1.3,
    },
  ],
  pivots: { printer: [12, 17], paper: [12, 16.2] },
  motion: [
    { part: 'paper', prop: 'scaleY', from: -1, stiffness: 90, damping: 14 },
    tick('paper', 0, 1, 0.8),
    tick('paper', 0.08, 1.06, 0.7),
    tick('paper', 0.16, 1.12, 0.7),
    tick('paper', 0.24, 1.19, 0.8),
    M.hop('printer', 0.6, { stiffness: 600, damping: 8 }),
  ],
  sound: { material: 'ratchet', pitch: 600, gain: 0.7 },
})

/* ---------- gamepad ---------- */
const PAD =
  'M7.5 6.5H16.5C19.3 6.5 21 8.6 21.4 11.4L22 15.6C22.3 17.6 20.9 19.4 19 19.4C17.8 19.4 16.9 18.8 16.3 17.8L15.4 16.5H8.6L7.7 17.8' +
  'C7.1 18.8 6.2 19.4 5 19.4C3.1 19.4 1.7 17.6 2 15.6L2.6 11.4C3 8.6 4.7 6.5 7.5 6.5Z'
const PAD_UP = scaleAbs(PAD, 1, 12, 12, 0, -1)

export const gamepad = /*#__PURE__*/ make({
  id: 'gamepad',
  name: 'Gamepad',
  category: 'devices',
  tags: ['game', 'controller', 'play', 'console', 'fun'],
  root: 'pad',
  layers: [
    {
      part: 'body',
      shape: PAD_UP,
      line: scaleAbs(PAD, 0.9, 12, 12, 0, -1),
      marks: 'M7 9.6V12.4M5.6 11H8.4',
      dots: circle(16, 10, 1.05) + circle(18, 12.2, 1.05),
      glint: 'M4.6 9.4C5 8.2 5.7 7.3 6.8 6.9',
    },
  ],
  pivots: { pad: [12, 12], body: [12, 12] },
  motion: [
    M.swing('pad', 10, { stiffness: 160, damping: 6, hit: H.ends(3, 0.3) }),
    M.pop('body', -0.08, { stiffness: 260, damping: 9 }),
  ],
  sound: { material: 'bubble', pitch: 560, gain: 0.75 },
})

export const setD = [
  palette, image, video, music, headphones, mic, volume, play, pause, phone, mail, wifi,
  battery, power, plug, bulb, monitor, laptop, smartphone, watch, keyboard, printer, gamepad,
]
