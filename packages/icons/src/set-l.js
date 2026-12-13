/* Set L: media, devices, money, safety, health, science and tools. Built with the icon factory (see _make.js). */
import { make, M, H } from './_make.js'
import { circle, ellipse, roundRect, roundedPolygon, scaleAbs } from './_kit.js'

const n = (v) => +v.toFixed(2)
const rad = (deg) => (deg * Math.PI) / 180
/** Rotates a point about (cx, cy). */
const rot = ([x, y], deg, cx = 12, cy = 12) => {
  const a = rad(deg)
  return [n(cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a)), n(cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a))]
}
/** A point on a circle as [x, y]; 0° points right, -90° up. */
const pt = (cx, cy, r, deg) => [n(cx + r * Math.cos(rad(deg))), n(cy + r * Math.sin(rad(deg)))]
const P = (cx, cy, r, deg) => pt(cx, cy, r, deg).join(' ')
/** An open arc, clockwise from a0 to a1. */
const arcLine = (cx, cy, r, a0, a1) => `M${P(cx, cy, r, a0)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${P(cx, cy, r, a1)}`
/** A straight segment. */
const seg = ([ax, ay], [bx, by]) => `M${ax} ${ay}L${bx} ${by}`
/** A rectangle turned by deg about (cx, cy), corners rounded. */
const turnedRect = (x, y, w, h, r, deg, cx = 12, cy = 12) =>
  roundedPolygon([[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map((p) => rot(p, deg, cx, cy)), r)
/**
 * Scales an absolute path (M L C Q A Z, numbers separated by spaces) by k and turns it by deg
 * about the origin, then moves it by (dx, dy). Arcs only for circles.
 */
const turnPath = (d, deg, dx, dy, k = 1) =>
  d.replace(/([MLCQA])([^MLCQAZ]*)/g, (_, c, args) => {
    const v = args.trim().split(/[\s,]+/).map(Number)
    const out = []
    const move = (x, y) => {
      const [px, py] = rot([x * k, y * k], deg, 0, 0)
      return [n(px + dx), n(py + dy)]
    }
    if (c === 'A') for (let i = 0; i < v.length; i += 7) out.push(n(v[i] * k), n(v[i + 1] * k), v[i + 2], v[i + 3], v[i + 4], ...move(v[i + 5], v[i + 6]))
    else for (let i = 0; i < v.length; i += 2) out.push(...move(v[i], v[i + 1]))
    return c + out.join(' ')
  })
/** Lean a part drawn upright about the origin: scale by k, turn by deg, move to (dx, dy). */
const lean = (deg, k, dx, dy) => {
  const at = (x, y) => {
    const [px, py] = rot([x * k, y * k], deg, 0, 0)
    return [n(px + dx), n(py + dy)]
  }
  return { at, path: (d) => turnPath(d, deg, dx, dy, k), poly: (pts, r) => roundedPolygon(pts.map((q) => at(...q)), r), seg: (a, b) => seg(at(...a), at(...b)) }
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

/* ---------- film reel ---------- */
const REEL = [11.2, 11]
const REEL_HOLES = [-90, -18, 54, 126, 198].map((d) => circle(...pt(REEL[0], REEL[1], 4.7, d), 1.85)).join('') + circle(REEL[0], REEL[1], 0.9)

export const film = /*#__PURE__*/ make({
  id: 'film',
  name: 'Film',
  category: 'media',
  tags: ['movie', 'reel', 'cinema', 'video', 'footage'],
  layers: [
    { lines: 'M11.2 20H20.6', w: 1.8 },
    {
      part: 'reel',
      shape: circle(REEL[0], REEL[1], 8.8),
      line: circle(REEL[0], REEL[1], 7.9),
      dots: REEL_HOLES,
      glint: arcLine(REEL[0], REEL[1], 7.4, -168, -122),
    },
  ],
  pivots: { reel: REEL },
  motion: [
    M.spin('reel', -144, { stiffness: 46, damping: 9, hit: H.at({ pitch: 1 }) }),
    tick('reel', 0.1, 1.12, 0.6),
    tick('reel', 0.2, 1.06, 0.5),
    tick('reel', 0.32, 1, 0.4),
  ],
  sound: { material: 'shutter', pitch: 1000, gain: 0.6 },
})

/* ---------- clapper ---------- */
export const clapper = /*#__PURE__*/ make({
  id: 'clapper',
  name: 'Clapperboard',
  category: 'media',
  tags: ['movie', 'film', 'scene', 'action', 'production'],
  root: 'clap',
  layers: [
    {
      part: 'board',
      shape: roundRect(3, 10.4, 18, 10.4, 2.4),
      line: roundRect(3.9, 11.3, 16.2, 8.6, 1.7),
      marks: 'M6.8 14.6H13M6.8 17.4H10.2',
      glint: 'M4.4 15.6V14C4.4 13 4.9 12.3 5.8 12',
    },
    {
      part: 'arm',
      shape: roundedPolygon([[3, 5.2], [21, 5.2], [21, 8.8], [3, 8.8]], 1.2),
      line: roundedPolygon([[3.9, 6.1], [20.1, 6.1], [20.1, 7.9], [3.9, 7.9]], 0.6),
      marks: 'M8.4 5.4L6.8 8.6M13 5.4L11.4 8.6M17.6 5.4L16 8.6',
      mw: 1.5,
      accent: true,
    },
  ],
  pivots: { clap: [12, 20], arm: [3.6, 8.8] },
  motion: [
    { part: 'arm', prop: 'rotate', from: -30, stiffness: 240, damping: 15, hit: H.land(1, 0.4) },
    M.hop('clap', 0.9, { stiffness: 420, damping: 10, delay: 0.1 }),
  ],
  sound: { material: 'wood', pitch: 820, gain: 0.9 },
})

/* ---------- radio ---------- */
export const radio = /*#__PURE__*/ make({
  id: 'radio',
  name: 'Radio',
  category: 'media',
  tags: ['fm', 'broadcast', 'music', 'tune', 'station'],
  root: 'radio',
  layers: [
    { part: 'ant', lines: 'M6.6 7.6L16.8 3', w: 1.8 },
    {
      part: 'body',
      shape: roundRect(2.6, 8, 18.8, 12.2, 3),
      line: roundRect(3.5, 8.9, 17, 10.4, 2.3),
      marks: 'M13 11.8H18M13 14.4H18M13 17H16.4',
      mw: 1.4,
      dots: circle(7.6, 14.1, 2.5),
      glint: 'M4 13.6V12C4 11 4.5 10.2 5.4 9.9',
    },
  ],
  pivots: { radio: [12, 20], ant: [6.6, 7.8] },
  motion: [
    M.hop('radio', -1.8, { stiffness: 170, damping: 7, hit: H.at({ pitch: 1 }) }),
    M.swing('ant', 12, { stiffness: 110, damping: 5 }),
    { part: 'radio', prop: 'scaleY', kick: -0.06, stiffness: 300, damping: 9 },
    tick('radio', 0.18, 1.5, 0.6),
  ],
  sound: { material: 'blip', pitch: 620, gain: 0.65 },
})

/* ---------- tv ---------- */
const TV = roundRect(2.6, 7.6, 18.8, 13, 3.2)
const TV_SCREEN = roundRect(5, 10, 10.8, 8.2, 2)

export const tv = /*#__PURE__*/ make({
  id: 'tv',
  name: 'TV',
  category: 'media',
  tags: ['television', 'show', 'watch', 'screen', 'retro'],
  root: 'tv',
  layers: [
    { part: 'ears', lines: 'M8.2 2.6L12 7M15.8 2.6L12 7', w: 1.8 },
    {
      part: 'body',
      shape: TV + TV_SCREEN,
      rule: 'evenodd',
      line: roundRect(3.5, 8.5, 17, 11.2, 2.5) + TV_SCREEN,
      dots: circle(18.6, 12, 1.1) + circle(18.6, 15.4, 1.1),
      glint: 'M3.8 14.2V12C3.8 11 4.2 10.1 5 9.6',
    },
    { part: 'pic', lines: 'M7.8 12.8H13M7.8 15.4H11', w: 1.5, hidden: true },
  ],
  pivots: { tv: [12, 20.6], ears: [12, 7] },
  motion: [
    M.swing('ears', 14, { stiffness: 120, damping: 5, hit: H.ends(2, 0.3) }),
    M.pop('tv', -0.06, { stiffness: 280, damping: 10 }),
    M.flash('pic', { stiffness: 60, damping: 10 }),
  ],
  sound: { material: 'zap', pitch: 1150, gain: 0.5 },
})

/* ---------- speaker ---------- */
const WOOF = [12, 14.8]

export const speaker = /*#__PURE__*/ make({
  id: 'speaker',
  name: 'Speaker',
  category: 'media',
  tags: ['audio', 'sound', 'bass', 'loud', 'hifi'],
  root: 'box',
  layers: [
    {
      part: 'cab',
      shape: roundRect(5, 2.4, 14, 19.2, 3.4) + circle(WOOF[0], WOOF[1], 4.2),
      rule: 'evenodd',
      line: roundRect(5.9, 3.3, 12.2, 17.4, 2.7) + circle(WOOF[0], WOOF[1], 4.2),
      dots: circle(12, 6.6, 1.6),
      glint: 'M6.4 9V6.4C6.4 5.4 6.9 4.6 7.8 4.2',
    },
    { part: 'cone', shape: circle(WOOF[0], WOOF[1], 2.4), line: circle(WOOF[0], WOOF[1], 1.5), accent: true },
  ],
  pivots: { box: [12, 21.6], cone: WOOF },
  motion: [
    M.pop('cone', 0.45, { stiffness: 380, damping: 7, hit: H.at({ pitch: 1 }) }),
    { part: 'box', prop: 'scaleY', kick: -0.07, stiffness: 340, damping: 9 },
    { part: 'cone', prop: 'scale', kick: 0.35, stiffness: 380, damping: 8, delay: 0.3, hit: H.at({ pitch: 0.9, gain: 0.7 }) },
  ],
  sound: { material: 'thud', pitch: 360, gain: 0.85 },
})

/* ---------- guitar (drawn upright about the origin, then leaned) ---------- */
const GT = (d) => turnPath(d, 42, 11.13, 13.13, 1.12)
/** A point of the upright guitar, leaned. */
const gtP = (x, y) => GT(`M${x} ${y}`).slice(1).split(' ').map(Number)
const GT_BODY = GT('M-3.05 0.3A3.4 3.4 0 1 1 3.05 0.3A4.5 4.5 0 1 1 -3.05 0.3Z')
const GT_HEAD = roundedPolygon([[-1.3, -11.2], [1.3, -11.2], [1.3, -8.4], [-1.3, -8.4]].map((p) => gtP(...p)), 0.8)

export const guitar = /*#__PURE__*/ make({
  id: 'guitar',
  name: 'Guitar',
  category: 'media',
  tags: ['music', 'acoustic', 'instrument', 'strum', 'band'],
  root: 'guitar',
  layers: [
    { part: 'neck', lines: GT('M0 -3.8L0 -8.8'), w: 2.1 },
    { part: 'head', shape: GT_HEAD, accent: true },
    {
      part: 'body',
      shape: GT_BODY,
      dots: circle(...gtP(0, 1.1), 1.6),
      marks: GT('M-1.8 5.2L1.8 5.2'),
      glint: GT('M-3.4 3.4C-3.6 2.4 -3.3 1.6 -2.6 1.1'),
    },
  ],
  pivots: { guitar: gtP(0, 3.6), body: gtP(0, 3.6) },
  motion: [
    M.swing('guitar', 7, { stiffness: 170, damping: 5, hit: H.at({ pitch: 1 }) }),
    M.pop('body', 0.07, { stiffness: 420, damping: 6 }),
    tick('guitar', 0.06, 1.26, 0.7),
    tick('guitar', 0.12, 1.5, 0.55),
  ],
  sound: { material: 'pluck', pitch: 330, gain: 0.85 },
})

/* ---------- piano ---------- */
const PIANO_KEYS = [7.2, 12, 16.8]
/** A black key hanging from the top of the case (flat top); grow makes the slot around it. */
const blackKey = (cx, grow = 0) => {
  const x0 = n(cx - 1.4 - grow)
  const x1 = n(cx + 1.4 + grow)
  const y1 = n(13 + grow)
  const r = n(0.7 + grow)
  return `M${x0} 6.2H${x1}V${n(y1 - r)}A${r} ${r} 0 0 1 ${n(x1 - r)} ${y1}H${n(x0 + r)}A${r} ${r} 0 0 1 ${x0} ${n(y1 - r)}Z`
}

export const piano = /*#__PURE__*/ make({
  id: 'piano',
  name: 'Piano',
  category: 'media',
  tags: ['keys', 'music', 'instrument', 'melody', 'synth'],
  root: 'piano',
  layers: [
    {
      part: 'case',
      shape: roundRect(2.4, 4, 19.2, 16, 2.8),
      line: roundRect(3.3, 4.9, 17.4, 14.2, 2.1),
      marks: PIANO_KEYS.map((x) => `M${x} 15V18.3`).join(''),
      dots: PIANO_KEYS.map((x) => blackKey(x, 0.5)).join(''),
      glint: 'M3.8 9.6V7.6C3.8 6.6 4.3 5.8 5.2 5.5',
    },
    ...PIANO_KEYS.map((x, i) => ({ part: `k${i + 1}`, shape: blackKey(x), line: `M${x} 7.8V11.8`, accent: true })),
  ],
  pivots: { piano: [12, 20], k1: [7.2, 6.6], k2: [12, 6.6], k3: [16.8, 6.6] },
  motion: [
    M.hop('k1', 1, { stiffness: 420, damping: 12, hit: H.at({ pitch: 1 }) }),
    M.stretchY('k1', -0.14, { stiffness: 420, damping: 12 }),
    M.hop('k2', 1, { stiffness: 420, damping: 12, delay: 0.12, hit: H.at({ pitch: 1.26, gain: 0.9 }) }),
    M.stretchY('k2', -0.14, { stiffness: 420, damping: 12, delay: 0.12 }),
    M.hop('k3', 1, { stiffness: 420, damping: 12, delay: 0.24, hit: H.at({ pitch: 1.5, gain: 0.85 }) }),
    M.stretchY('k3', -0.14, { stiffness: 420, damping: 12, delay: 0.24 }),
    M.hop('piano', 0.5, { stiffness: 300, damping: 10 }),
  ],
  sound: { material: 'pluck', pitch: 520, gain: 0.75 },
})

/* ---------- drum ---------- */
const DRUM_BODY =
  'M3.4 11.8C4.6 14 8 15.4 12 15.4C16 15.4 19.4 14 20.6 11.8V17.2C20.6 19.4 16.8 21.2 12 21.2C7.2 21.2 3.4 19.4 3.4 17.2Z'

export const drum = /*#__PURE__*/ make({
  id: 'drum',
  name: 'Drum',
  category: 'media',
  tags: ['beat', 'music', 'rhythm', 'percussion', 'snare'],
  root: 'drum',
  layers: [
    { part: 'shell', shape: DRUM_BODY, marks: 'M7.6 16.6V18.8M12 17.2V19.4M16.4 16.6V18.8', mw: 1.4 },
    { part: 'skin', shape: ellipse(12, 10.4, 8.6, 3.2), line: ellipse(12, 10.4, 7.9, 2.5), glint: 'M5.8 9.6C6.8 8.6 8.6 8 10.4 7.8' },
    { part: 'sl', lines: 'M4.4 2.6L10 8.6', w: 1.8 },
    { part: 'sr', lines: 'M19.6 2.6L14 8.6', w: 1.8 },
  ],
  pivots: { drum: [12, 21], skin: [12, 10.4], sl: [4.4, 2.6], sr: [19.6, 2.6] },
  motion: [
    { part: 'sl', prop: 'rotate', from: -22, stiffness: 320, damping: 14, hit: H.land(1, 0.4) },
    { part: 'sr', prop: 'rotate', from: 22, stiffness: 320, damping: 14, delay: 0.14, hit: H.land(1, 0.4) },
    M.stretchY('skin', -0.18, { stiffness: 420, damping: 8, delay: 0.04 }),
    { part: 'drum', prop: 'scaleY', kick: -0.05, stiffness: 400, damping: 9, delay: 0.16, hit: H.at({ pitch: 0.75, gain: 0.8 }) },
  ],
  sound: { material: 'thud', pitch: 340, gain: 0.9 },
})

/* ---------- vinyl ---------- */
export const vinyl = /*#__PURE__*/ make({
  id: 'vinyl',
  name: 'Vinyl',
  category: 'media',
  tags: ['record', 'music', 'album', 'dj', 'retro'],
  layers: [
    {
      part: 'disc',
      shape: circle(12, 12, 9.6),
      line: circle(12, 12, 8.7),
      marks: arcLine(12, 12, 6.3, -160, -112) + arcLine(12, 12, 6.3, 20, 68) + circle(12, 12, 3),
      mw: 1.4,
      dots: circle(12, 12, 0.9),
      glint: arcLine(12, 12, 8.2, -166, -128),
    },
  ],
  pivots: { disc: [12, 12] },
  motion: [
    M.spin('disc', -200, { stiffness: 30, damping: 9, hit: H.at({ pitch: 1 }) }),
    { part: 'disc', prop: 'rotate', kick: -40, stiffness: 170, damping: 6, delay: 0.05, hit: H.ends(2, 0.4) },
  ],
  sound: { material: 'paper', pitch: 760, gain: 0.7 },
})

/* ---------- cassette ---------- */
const REELS = [[8.2, 11], [15.8, 11]]
const spokes = ([cx, cy]) => [-90, 30, 150].map((d) => seg([cx, cy], pt(cx, cy, 1.3, d))).join('')

export const cassette = /*#__PURE__*/ make({
  id: 'cassette',
  name: 'Cassette',
  category: 'media',
  tags: ['tape', 'mixtape', 'audio', 'retro', 'record'],
  layers: [
    {
      part: 'shell',
      shape: roundRect(2.4, 5, 19.2, 14, 2.6) + REELS.map(([x, y]) => circle(x, y, 2.4)).join(''),
      rule: 'evenodd',
      line: roundRect(3.3, 5.9, 17.4, 12.2, 1.9) + REELS.map(([x, y]) => circle(x, y, 2.4)).join(''),
      marks: 'M7.4 18.2L8.4 15.8H15.6L16.6 18.2',
      mw: 1.4,
      glint: 'M3.7 9.8V8.2C3.7 7.2 4.2 6.5 5.1 6.2',
    },
    { part: 'r1', lines: spokes(REELS[0]), w: 1.3 },
    { part: 'r2', lines: spokes(REELS[1]), w: 1.3 },
  ],
  pivots: { r1: REELS[0], r2: REELS[1], shell: [12, 12] },
  motion: [
    M.spin('r1', -300, { stiffness: 26, damping: 10 }),
    M.spin('r2', -300, { stiffness: 26, damping: 10, delay: 0.03 }),
    M.pop('shell', -0.05, { stiffness: 300, damping: 10, hit: H.at({ pitch: 1 }) }),
    tick('shell', 0.16, 1.2, 0.5),
  ],
  sound: { material: 'latch', pitch: 700, gain: 0.75 },
})

/* ---------- projector ---------- */
const PJ_REELS = [[6.6, 6.6], [13.6, 6.6]]
const reelHoles = ([cx, cy]) => [-90, 30, 150].map((d) => circle(...pt(cx, cy, 1.55, d), 0.75)).join('')

export const projector = /*#__PURE__*/ make({
  id: 'projector',
  name: 'Projector',
  category: 'media',
  tags: ['movie', 'cinema', 'film', 'present', 'screening'],
  root: 'proj',
  layers: [
    { part: 'body', shape: roundRect(2.4, 10.6, 14.6, 9, 2.4), line: roundRect(3.3, 11.5, 12.8, 7.2, 1.7), glint: 'M3.8 15.4V14C3.8 13 4.3 12.3 5.2 12' },
    { part: 'lens', shape: roundedPolygon([[17.8, 12.8], [21.4, 11.6], [21.4, 17.2], [17.8, 16]], 0.8), accent: true },
    { part: 'ra', shape: circle(...PJ_REELS[0], 3.3), dots: reelHoles(PJ_REELS[0]) },
    { part: 'rb', shape: circle(...PJ_REELS[1], 3.3), dots: reelHoles(PJ_REELS[1]) },
  ],
  pivots: { proj: [12, 19.6], ra: PJ_REELS[0], rb: PJ_REELS[1] },
  motion: [
    M.spin('ra', -240, { stiffness: 28, damping: 9 }),
    M.spin('rb', -240, { stiffness: 28, damping: 9, delay: 0.04 }),
    M.hop('proj', 0.6, { stiffness: 700, damping: 9, hit: H.at({ pitch: 1 }) }),
    tick('proj', 0.1, 1.06, 0.6),
    tick('proj', 0.2, 1, 0.5),
    tick('proj', 0.3, 0.94, 0.4),
  ],
  sound: { material: 'ratchet', pitch: 1200, gain: 0.55 },
})

/* ---------- tablet ---------- */
export const tablet = /*#__PURE__*/ make({
  id: 'tablet',
  name: 'Tablet',
  category: 'devices',
  tags: ['ipad', 'device', 'screen', 'read', 'touch'],
  root: 'tab',
  layers: [
    {
      part: 'slab',
      shape: roundRect(4.2, 2.4, 15.6, 19.2, 3),
      line: roundRect(5.1, 3.3, 13.8, 17.4, 2.3),
      marks: roundRect(7, 6.2, 10, 12.6, 0.8),
      mw: 1.4,
      dots: circle(12, 4.3, 0.75),
      glint: 'M5.6 9.4V6.4C5.6 5.4 6.1 4.6 7 4.2',
    },
  ],
  pivots: { tab: [12, 12] },
  motion: [
    M.spin('tab', -90, { stiffness: 90, damping: 9, hit: H.land(1, 0.4) }),
    M.pop('tab', -0.12, { stiffness: 200, damping: 12 }),
  ],
  sound: { material: 'click', pitch: 700, gain: 0.7 },
})

/* ---------- router ---------- */
const RW = [12, 10.8]

export const router = /*#__PURE__*/ make({
  id: 'router',
  name: 'Router',
  category: 'devices',
  tags: ['wifi', 'network', 'internet', 'modem', 'hotspot'],
  root: 'router',
  layers: [
    { part: 'ants', lines: 'M5.6 11.6L4.2 4.4M18.4 11.6L19.8 4.4', w: 2 },
    {
      part: 'box',
      shape: roundRect(2.6, 12.2, 18.8, 8, 2.6),
      line: roundRect(3.5, 13.1, 17, 6.2, 1.9),
      dots: circle(6.6, 16.2, 0.95) + circle(9.6, 16.2, 0.95) + circle(12.6, 16.2, 0.95),
      glint: 'M4 16.2V15.2C4 14.4 4.4 13.8 5.1 13.6',
    },
    { part: 'w1', lines: arcLine(RW[0], RW[1], 2.4, -135, -45), w: 1.8 },
    { part: 'w2', lines: arcLine(RW[0], RW[1], 5, -132, -48), w: 1.8 },
  ],
  pivots: { router: [12, 20], ants: [12, 12], w1: RW, w2: RW },
  motion: [
    M.hop('router', -1.2, { stiffness: 220, damping: 9, hit: H.at({ pitch: 1 }) }),
    { part: 'ants', prop: 'scaleX', kick: 0.12, stiffness: 200, damping: 6 },
    fadeIn('w1', 0.12, { hit: H.at({ pitch: 1.26, gain: 0.8 }) }),
    M.pop('w1', -0.3, { delay: 0.12, stiffness: 260, damping: 10 }),
    fadeIn('w2', 0.24, { hit: H.at({ pitch: 1.5, gain: 0.7 }) }),
    M.pop('w2', -0.2, { delay: 0.24, stiffness: 260, damping: 10 }),
  ],
  sound: { material: 'blip', pitch: 1100, gain: 0.55 },
})

/* ---------- satellite (drawn level, then turned -45°) ---------- */
const ST = -45
const stP = (p) => rot(p, ST)
const SAT_WAVE = [12, 6.6]

export const satellite = /*#__PURE__*/ make({
  id: 'satellite',
  name: 'Satellite',
  category: 'devices',
  tags: ['space', 'orbit', 'signal', 'gps', 'broadcast'],
  root: 'sat',
  layers: [
    { lines: seg(stP([8.4, 12]), stP([9.8, 12])) + seg(stP([14.2, 12]), stP([15.6, 12])), w: 1.6 },
    { part: 'pl', shape: turnedRect(2.4, 9.8, 6, 4.4, 0.9, ST), marks: seg(stP([3.6, 12]), stP([7.2, 12])), mw: 1.2 },
    { part: 'pr', shape: turnedRect(15.6, 9.8, 6, 4.4, 0.9, ST), marks: seg(stP([16.8, 12]), stP([20.4, 12])), mw: 1.2 },
    { part: 'core', shape: turnedRect(9.6, 9.8, 4.8, 5, 1.3, ST), glint: seg(stP([10.6, 12.2]), stP([10.6, 11])) },
    {
      part: 'dish',
      shape: turnPath('M-2.4 -4.6A2.4 2.4 0 0 0 2.4 -4.6Z', ST, 12, 12),
      accent: true,
    },
    { part: 'w1', lines: arcLine(...SAT_WAVE, 2.4, -135 + ST, -45 + ST), w: 1.6 },
    { part: 'w2', lines: arcLine(...SAT_WAVE, 4.6, -132 + ST, -48 + ST), w: 1.6 },
  ],
  pivots: { sat: [12, 12], w1: SAT_WAVE, w2: SAT_WAVE },
  motion: [
    M.swing('sat', -8, { stiffness: 70, damping: 6 }),
    M.hop('sat', -1, { stiffness: 90, damping: 7, hit: H.at({ pitch: 1, gain: 0.7 }) }),
    fadeIn('w1', 0.12, { hit: H.at({ pitch: 1.26, gain: 0.8 }) }),
    fadeIn('w2', 0.26, { hit: H.at({ pitch: 1.5, gain: 0.7 }) }),
  ],
  sound: { material: 'chime', pitch: 1300, gain: 0.55 },
})

/* ---------- antenna ---------- */
const AT = [12, 7.2]

export const antenna = /*#__PURE__*/ make({
  id: 'antenna',
  name: 'Antenna',
  category: 'devices',
  tags: ['broadcast', 'tower', 'signal', 'radio', 'transmit'],
  layers: [
    { part: 'mast', lines: 'M12 9.6L7.6 21M12 9.6L16.4 21M9.4 16H14.6', w: 1.9 },
    { part: 'ball', shape: circle(...AT, 2.4), line: circle(...AT, 1.8), glint: arcLine(...AT, 1.5, -160, -110) },
    { part: 'w1', lines: arcLine(...AT, 4.6, 145, 215) + arcLine(...AT, 4.6, -35, 35), w: 1.8 },
    { part: 'w2', lines: arcLine(...AT, 7.6, 148, 212) + arcLine(...AT, 7.6, -32, 32), w: 1.8 },
  ],
  pivots: { ball: AT, w1: AT, w2: AT, mast: [12, 21] },
  motion: [
    M.pop('ball', 0.35, { stiffness: 320, damping: 8, hit: H.at({ pitch: 1 }) }),
    fadeIn('w1', 0.1, { hit: H.at({ pitch: 1.19, gain: 0.8 }) }),
    M.pop('w1', -0.25, { delay: 0.1, stiffness: 240, damping: 10 }),
    fadeIn('w2', 0.22, { hit: H.at({ pitch: 1.41, gain: 0.7 }) }),
    M.pop('w2', -0.18, { delay: 0.22, stiffness: 240, damping: 10 }),
  ],
  sound: { material: 'zap', pitch: 680, gain: 0.5 },
})

/* ---------- wireless pair (id: bluetooth; a generic symbol, not a brand mark) ---------- */
export const bluetooth = /*#__PURE__*/ make({
  id: 'bluetooth',
  name: 'Wireless pair',
  category: 'devices',
  tags: ['bluetooth', 'pair', 'wireless', 'connect', 'link'],
  layers: [
    {
      part: 'da',
      shape: roundRect(2.4, 3.6, 6.6, 12.8, 2.2),
      line: roundRect(3.3, 4.5, 4.8, 11, 1.5),
      dots: circle(5.7, 13.6, 0.8),
      glint: 'M3.8 8.6V6.6C3.8 5.9 4.1 5.3 4.7 5.1',
    },
    { part: 'db', shape: roundRect(16, 6.4, 5.6, 7.2, 2.2), line: roundRect(16.9, 7.3, 3.8, 5.4, 1.4), dots: circle(18.8, 10, 0.8) },
    { part: 'wa', lines: arcLine(9.4, 10, 2.4, -48, 48), w: 1.8 },
    { part: 'wb', lines: arcLine(9.4, 10, 5, -40, 40), w: 1.8 },
  ],
  pivots: { da: [5.7, 16.4], db: [18.8, 13.6], wa: [9.4, 10], wb: [9.4, 10] },
  motion: [
    M.nudge('da', -1, { stiffness: 220, damping: 9, hit: H.at({ pitch: 1 }) }),
    fadeIn('wa', 0.1, { hit: H.at({ pitch: 1.26, gain: 0.8 }) }),
    M.pop('wa', -0.4, { delay: 0.1, stiffness: 260, damping: 10 }),
    fadeIn('wb', 0.2, { hit: H.at({ pitch: 1.5, gain: 0.8 }) }),
    M.pop('wb', -0.3, { delay: 0.2, stiffness: 260, damping: 10 }),
    M.pop('db', 0.25, { delay: 0.3, stiffness: 320, damping: 8, hit: H.at({ pitch: 2, gain: 0.7 }) }),
  ],
  sound: { material: 'blip', pitch: 1400, gain: 0.55 },
})

/* ---------- sd card ---------- */
export const sdCard = /*#__PURE__*/ make({
  id: 'sdCard',
  name: 'SD card',
  category: 'devices',
  tags: ['memory', 'storage', 'card', 'camera', 'save'],
  layers: [
    {
      part: 'card',
      shape: roundedPolygon([[5.2, 2.4], [14.2, 2.4], [18.8, 7], [18.8, 21.6], [5.2, 21.6]], 1.8),
      line: roundedPolygon([[6.1, 3.3], [13.8, 3.3], [17.9, 7.4], [17.9, 20.7], [6.1, 20.7]], 1.2),
      marks: 'M8.6 5.6V8.4M11.2 5.6V8.4M13.8 6.8V8.4',
      mw: 1.4,
      glint: 'M6.6 13V11',
    },
  ],
  pivots: { card: [12, 21.6] },
  motion: [
    M.fromY('card', -4.5, { stiffness: 240, damping: 12, hit: H.land(1, 0.4) }),
    { part: 'card', prop: 'scaleY', kick: -0.08, stiffness: 400, damping: 12, delay: 0.1 },
  ],
  sound: { material: 'click', pitch: 1300, gain: 0.7 },
})

/* ---------- mouse ---------- */
const WHEEL = roundRect(11.1, 6, 1.8, 3.2, 0.9)

export const mouse = /*#__PURE__*/ make({
  id: 'mouse',
  name: 'Mouse',
  category: 'devices',
  tags: ['click', 'pointer', 'computer', 'scroll', 'input'],
  root: 'mouse',
  layers: [
    {
      part: 'shell',
      shape: roundRect(5.8, 2.4, 12.4, 19.2, 6.2),
      line: roundRect(6.7, 3.3, 10.6, 17.4, 5.3),
      marks: 'M12 2.8V4.6',
      dots: roundRect(10.2, 5.1, 3.6, 5, 1.8),
      glint: 'M7.4 11.4V8.6C7.4 6.6 8.4 5 9.8 4.2',
    },
    { part: 'wheel', shape: WHEEL, line: 'M12 7V8.2', accent: true },
  ],
  pivots: { mouse: [12, 21.6], wheel: [12, 7.6] },
  motion: [
    { part: 'mouse', prop: 'scaleY', kick: -0.07, stiffness: 520, damping: 14, hit: H.at({ pitch: 1 }) },
    { part: 'mouse', prop: 'scaleY', kick: -0.07, stiffness: 520, damping: 14, delay: 0.13, hit: H.at({ pitch: 1.06, gain: 0.85 }) },
    M.hop('wheel', 1.2, { stiffness: 160, damping: 6, delay: 0.05 }),
  ],
  sound: { material: 'click', pitch: 1100, gain: 0.75 },
})

/* ---------- vr headset ---------- */
const VR =
  'M6.4 6.2H17.6C19.3 6.2 20.6 7.5 20.6 9.2V14.8C20.6 16.5 19.3 17.8 17.6 17.8H15.6C14.9 17.8 14.3 17.4 14 16.8L13.3 15.4C12.8 14.4 11.2 14.4 10.7 15.4' +
  'L10 16.8C9.7 17.4 9.1 17.8 8.4 17.8H6.4C4.7 17.8 3.4 16.5 3.4 14.8V9.2C3.4 7.5 4.7 6.2 6.4 6.2Z'

export const vr = /*#__PURE__*/ make({
  id: 'vr',
  name: 'VR headset',
  category: 'devices',
  tags: ['virtual reality', 'headset', 'goggles', 'metaverse', 'immersive'],
  root: 'vr',
  layers: [
    { lines: 'M3.6 11.2H2.2M20.4 11.2H21.8', w: 2.4 },
    { part: 'visor', shape: VR, line: scaleAbs(VR, 0.9, 12, 12), marks: 'M6.6 10H9', mw: 1.4, glint: 'M5 12.6V10.4C5 9.6 5.5 9 6.2 8.8' },
  ],
  pivots: { vr: [12, 12] },
  motion: [
    M.swing('vr', 9, { stiffness: 90, damping: 6, hit: H.ends(2, 0.3) }),
    M.nudge('vr', 1.2, { stiffness: 90, damping: 6 }),
  ],
  sound: { material: 'air', pitch: 640, gain: 0.7 },
})

/* ---------- drone ---------- */
const ROTORS = [[5.8, 5.8], [18.2, 5.8], [5.8, 18.2], [18.2, 18.2]]

export const drone = /*#__PURE__*/ make({
  id: 'drone',
  name: 'Drone',
  category: 'devices',
  tags: ['quadcopter', 'fly', 'aerial', 'camera', 'uav'],
  root: 'drone',
  layers: [
    { lines: 'M8.2 8.2L9.6 9.6M15.8 8.2L14.4 9.6M8.2 15.8L9.6 14.4M15.8 15.8L14.4 14.4' + ROTORS.map(([x, y]) => circle(x, y, 3.3)).join(''), w: 1.5 },
    ...ROTORS.map(([x, y], i) => ({ part: 'p' + (i + 1), lines: seg([n(x - 1.9), n(y + 0.6)], [n(x + 1.9), n(y - 0.6)]), w: 1.5 })),
    { part: 'hub', shape: roundRect(8.6, 8.6, 6.8, 6.8, 2.6), line: roundRect(9.4, 9.4, 5.2, 5.2, 1.9), dots: circle(12, 12, 1.1), glint: 'M10 12V11.2C10 10.5 10.4 10 11 9.9' },
  ],
  pivots: { drone: [12, 12], p1: ROTORS[0], p2: ROTORS[1], p3: ROTORS[2], p4: ROTORS[3] },
  motion: [
    M.hop('drone', -1.8, { stiffness: 50, damping: 4, hit: H.at({ pitch: 1 }) }),
    ...ROTORS.map((_, i) => ({ part: 'p' + (i + 1), prop: 'rotate', from: i % 3 ? 720 : -720, stiffness: 16, damping: 7 })),
    M.swing('drone', 4, { stiffness: 60, damping: 5 }),
  ],
  sound: { material: 'air', pitch: 1100, gain: 0.6 },
})

/* ---------- banknote ---------- */
export const banknote = /*#__PURE__*/ make({
  id: 'banknote',
  name: 'Banknote',
  category: 'money',
  tags: ['cash', 'money', 'bill', 'pay', 'dollar'],
  layers: [
    {
      part: 'note',
      shape: roundRect(2.4, 5.8, 19.2, 12.4, 2.4),
      line: roundRect(3.3, 6.7, 17.4, 10.6, 1.7),
      marks: circle(12, 12, 2.7),
      dots: circle(6.2, 12, 1) + circle(17.8, 12, 1),
      glint: 'M3.8 11V9.4C3.8 8.4 4.3 7.6 5.2 7.3',
    },
  ],
  pivots: { note: [12, 12] },
  motion: [
    M.swing('note', 9, { stiffness: 150, damping: 4, hit: H.ends(3, 0.3) }),
    { part: 'note', prop: 'scaleY', kick: -0.4, stiffness: 260, damping: 5 },
    M.hop('note', -1.4, { stiffness: 120, damping: 7 }),
  ],
  sound: { material: 'paper', pitch: 1000, gain: 0.75 },
})

/* ---------- piggy bank ---------- */
const PIG =
  'M5 10.4H3.6C3 10.4 2.6 10.8 2.6 11.4V13.6C2.6 14.2 3 14.6 3.6 14.6H5.1C5.6 16 6.6 17.3 7.8 18.1V20.2C7.8 20.8 8.2 21.2 8.8 21.2H10' +
  'C10.6 21.2 11 20.8 11 20.2V19.3H14.6V20.2C14.6 20.8 15 21.2 15.6 21.2H16.8C17.4 21.2 17.8 20.8 17.8 20.2V17.8' +
  'C19.4 16.6 20.4 14.8 20.4 12.8C20.4 8.8 16.8 6.2 12.4 6.2C10.7 6.2 9.1 6.6 7.9 7.3L6.7 5C6.4 4.5 5.8 4.6 5.7 5.1L5.3 8.4C5.1 9 5 9.7 5 10.4Z'

export const piggyBank = /*#__PURE__*/ make({
  id: 'piggyBank',
  name: 'Piggy bank',
  category: 'money',
  tags: ['save', 'savings', 'money', 'budget', 'deposit'],
  root: 'pig',
  layers: [
    { lines: 'M20.3 12.4C21.3 12.4 21.8 11.6 21.6 10.8', w: 1.5 },
    {
      part: 'body',
      shape: PIG,
      line: scaleAbs(PIG, 0.9, 12, 13),
      marks: 'M10.8 9H14.4',
      dots: circle(7.6, 10.8, 0.9),
      glint: 'M7.6 14.4C7.6 12.8 8.2 11.6 9.2 10.8',
    },
    { part: 'coin', shape: circle(12.6, 7.4, 2.2), marks: 'M12.6 6.4V8.4', mw: 1, accent: true, hidden: true },
  ],
  pivots: { pig: [12, 21], coin: [12.6, 7.4] },
  motion: [
    { part: 'coin', prop: 'opacity', rest: 0, from: 1.6, stiffness: 120, damping: 16, clamp: [0, 1] },
    M.fromY('coin', -5.6, { stiffness: 170, damping: 16 }),
    { part: 'pig', prop: 'scaleY', kick: -0.08, stiffness: 380, damping: 9, delay: 0.16, hit: H.at({ pitch: 1 }) },
    M.swing('pig', 4, { stiffness: 150, damping: 6, delay: 0.16 }),
    tick('pig', 0.26, 1.33, 0.5),
  ],
  sound: { material: 'metal', pitch: 1500, gain: 0.6 },
})

/* ---------- line chart ---------- */
const CHART_LINE = 'M6.8 14.6L10.6 10.2L13.8 12.6L19.4 6'

export const chartLine = /*#__PURE__*/ make({
  id: 'chartLine',
  name: 'Line chart',
  category: 'money',
  tags: ['graph', 'analytics', 'growth', 'stats', 'trend'],
  layers: [
    { lines: 'M3.4 3.6V17.4C3.4 19.1 4.7 20.4 6.4 20.4H20.6', w: 1.8 },
    {
      part: 'plot',
      shape: roundedPolygon([[6.8, 14.6], [10.6, 10.2], [13.8, 12.6], [19.4, 6], [19.4, 17.6], [6.8, 17.6]], 0.7),
      line: CHART_LINE,
      lines: CHART_LINE,
      w: 2,
      glint: 'M8.2 15.6L10.4 13',
    },
    { part: 'dot', shape: circle(19.4, 6, 1.9), line: circle(19.4, 6, 1.2), accent: true },
  ],
  pivots: { plot: [12, 17.6], dot: [19.4, 6] },
  motion: [
    { part: 'plot', prop: 'scaleY', from: -0.85, stiffness: 140, damping: 11, hit: H.at({ pitch: 1 }) },
    M.pop('dot', -1, { delay: 0.14, stiffness: 300, damping: 9, hit: H.at({ pitch: 1.5, gain: 0.8 }) }),
  ],
  sound: { material: 'pop', pitch: 900, gain: 0.7 },
})

/* ---------- percent ---------- */
const ring = (cx, cy) => circle(cx, cy, 3.2) + circle(cx, cy, 1.2)

export const percent = /*#__PURE__*/ make({
  id: 'percent',
  name: 'Percent',
  category: 'money',
  tags: ['discount', 'sale', 'rate', 'off', 'interest'],
  layers: [
    { part: 'slash', lines: 'M18 4.6L6 19.4', w: 2.4 },
    { part: 'ra', shape: ring(6.8, 6.8), rule: 'evenodd', line: circle(6.8, 6.8, 2.3), glint: arcLine(6.8, 6.8, 2.6, -170, -120) },
    { part: 'rb', shape: ring(17.2, 17.2), rule: 'evenodd', line: circle(17.2, 17.2, 2.3), glint: arcLine(17.2, 17.2, 2.6, -170, -120) },
  ],
  pivots: { slash: [12, 12], ra: [6.8, 6.8], rb: [17.2, 17.2] },
  motion: [
    M.spin('slash', -70, { stiffness: 110, damping: 8 }),
    M.pop('ra', 0.4, { stiffness: 320, damping: 8, hit: H.at({ pitch: 1 }) }),
    M.pop('rb', 0.4, { stiffness: 320, damping: 8, delay: 0.13, hit: H.at({ pitch: 1.33, gain: 0.85 }) }),
  ],
  sound: { material: 'bubble', pitch: 820, gain: 0.7 },
})

/* ---------- scale ---------- */
const pan = (x) => 'M' + n(x - 2.6) + ' 13.4H' + n(x + 2.6) + 'C' + n(x + 2.6) + ' 15 ' + n(x + 1.4) + ' 16.4 ' + x + ' 16.4C' + n(x - 1.4) + ' 16.4 ' + n(x - 2.6) + ' 15 ' + n(x - 2.6) + ' 13.4Z'
const chains = (x) => seg([x, 7.6], [n(x - 2.2), 13.2]) + seg([x, 7.6], [n(x + 2.2), 13.2])
const TIP = 10
const TIP_Y = n(7.4 * Math.sin(rad(TIP)))

export const scale = /*#__PURE__*/ make({
  id: 'scale',
  name: 'Scale',
  category: 'money',
  tags: ['balance', 'justice', 'law', 'compare', 'weigh'],
  layers: [
    { lines: 'M12 7.6V19.8M8 20.4H16', w: 2 },
    { part: 'beam', shape: circle(12, 5.2, 1.7), line: circle(12, 5.2, 1), lines: 'M4.6 7.6H19.4', w: 2, accent: true },
    { part: 'pl', lines: chains(4.6), w: 1.2, shape: pan(4.6), glint: 'M3 14.2C3.2 14.8 3.5 15.2 4 15.5' },
    { part: 'pr', lines: chains(19.4), w: 1.2, shape: pan(19.4) },
  ],
  pivots: { beam: [12, 7.6], pl: [4.6, 7.6], pr: [19.4, 7.6] },
  motion: [
    { part: 'beam', prop: 'rotate', kick: TIP, stiffness: 70, damping: 5, hit: H.ends(3, 0.3) },
    { part: 'pl', prop: 'y', kick: -TIP_Y, stiffness: 70, damping: 5 },
    { part: 'pr', prop: 'y', kick: TIP_Y, stiffness: 70, damping: 5 },
  ],
  sound: { material: 'tin', pitch: 1000, gain: 0.6 },
})

/* ---------- safe ---------- */
const DIAL = [10.6, 11]

export const safe = /*#__PURE__*/ make({
  id: 'safe',
  name: 'Safe',
  category: 'safety',
  tags: ['vault', 'secure', 'money', 'lock', 'protect'],
  root: 'safe',
  layers: [
    { lines: 'M6.2 20.8H8.2M15.8 20.8H17.8', w: 2 },
    {
      part: 'box',
      shape: roundRect(2.6, 2.8, 18.8, 16.6, 2.8) + circle(...DIAL, 4.2),
      rule: 'evenodd',
      line: roundRect(3.5, 3.7, 17, 14.8, 2.1) + circle(...DIAL, 4.2),
      marks: 'M18 8.4V13.6',
      mw: 1.7,
      glint: 'M4 10V7C4 5.8 4.6 4.9 5.6 4.5',
    },
    { part: 'dial', shape: circle(...DIAL, 2.8), line: circle(...DIAL, 1.9), marks: 'M10.6 8.8V10.4', mw: 1.3, accent: true },
  ],
  pivots: { safe: [12, 20], dial: DIAL },
  motion: [
    M.spin('dial', -150, { stiffness: 50, damping: 11, hit: H.at({ pitch: 1 }) }),
    tick('dial', 0.08, 1.12, 0.7),
    tick('dial', 0.16, 1, 0.6),
    tick('dial', 0.24, 1.12, 0.6),
    { part: 'safe', prop: 'scale', kick: 0.04, stiffness: 400, damping: 10, delay: 0.36, hit: H.at({ pitch: 0.7, gain: 0.9 }) },
  ],
  sound: { material: 'ratchet', pitch: 900, gain: 0.65 },
})

/* ---------- unlock ---------- */
const OPEN_SHACKLE =
  'M6.9 10.6V7.6C6.9 4.8 9.2 2.5 12 2.5C14.8 2.5 17.1 4.8 17.1 7.6V7.9C17.1 8.5 16.6 9 16 9C15.4 9 14.9 8.5 14.9 7.9V7.6' +
  'C14.9 6 13.6 4.7 12 4.7C10.4 4.7 9.1 6 9.1 7.6V10.6Z'
const KEYHOLE =
  'M12 12.9C12.9 12.9 13.6 13.6 13.6 14.5C13.6 15.1 13.3 15.6 12.8 15.9V17.6C12.8 18 12.4 18.4 12 18.4' +
  'C11.6 18.4 11.2 18 11.2 17.6V15.9C10.7 15.6 10.4 15.1 10.4 14.5C10.4 13.6 11.1 12.9 12 12.9Z'

export const unlock = /*#__PURE__*/ make({
  id: 'unlock',
  name: 'Unlock',
  category: 'safety',
  tags: ['unlocked', 'open', 'access', 'unsecure', 'permit'],
  layers: [
    { part: 'shackle', shape: OPEN_SHACKLE, line: 'M8 10.6V7.6C8 5.4 9.8 3.6 12 3.6C14.2 3.6 16 5.4 16 7.6V7.9', accent: true },
    { part: 'body', shape: roundRect(4.5, 10, 15, 11, 3.2), line: roundRect(5.4, 10.9, 13.2, 9.2, 2.6), dots: KEYHOLE, glint: 'M6.6 14.2C6.6 13 7.5 12.1 8.7 12.1' },
  ],
  pivots: { shackle: [8, 10.6], body: [12, 15.5] },
  motion: [
    M.fromY('shackle', 2.4, { stiffness: 220, damping: 10, hit: H.at({ pitch: 1 }) }),
    { part: 'shackle', prop: 'rotate', kick: -14, stiffness: 140, damping: 6, delay: 0.06 },
    M.pop('body', -0.06, { stiffness: 320, damping: 10 }),
  ],
  sound: { material: 'latch', pitch: 900, gain: 0.8 },
})

/* ---------- pill (drawn level, turned -45°) ---------- */
const PILL_A = turnPath('M-0.45 -3.4L-5.6 -3.4A3.4 3.4 0 0 0 -5.6 3.4L-0.45 3.4Z', -45, 12, 12)
const PILL_B = turnPath('M0.45 -3.4L5.6 -3.4A3.4 3.4 0 0 1 5.6 3.4L0.45 3.4Z', -45, 12, 12)

export const pill = /*#__PURE__*/ make({
  id: 'pill',
  name: 'Pill',
  category: 'health',
  tags: ['medicine', 'capsule', 'drug', 'pharmacy', 'dose'],
  root: 'pill',
  layers: [
    { part: 'pa', shape: PILL_A, line: turnPath('M-0.45 -2.5L-5.6 -2.5A2.5 2.5 0 0 0 -5.6 2.5L-0.45 2.5Z', -45, 12, 12), glint: turnPath('M-4.6 -2.2L-6.6 -2.2', -45, 12, 12) },
    { part: 'pb', shape: PILL_B, line: turnPath('M0.45 -2.5L5.6 -2.5A2.5 2.5 0 0 1 5.6 2.5L0.45 2.5Z', -45, 12, 12), accent: true },
  ],
  pivots: { pill: [12, 12] },
  motion: [
    M.swing('pill', 18, { stiffness: 120, damping: 6, hit: H.ends(3, 0.3) }),
    M.nudge('pa', -0.9, { stiffness: 260, damping: 8 }),
    M.hop('pa', 0.9, { stiffness: 260, damping: 8 }),
    M.nudge('pb', 0.9, { stiffness: 260, damping: 8 }),
    M.hop('pb', -0.9, { stiffness: 260, damping: 8 }),
  ],
  sound: { material: 'tin', pitch: 1300, gain: 0.5 },
})

/* ---------- syringe (drawn level, turned -45°) ---------- */
const sy = (x, y) => rot([12 + x, 12 + y], -45)
const PUSH = 2.4

export const syringe = /*#__PURE__*/ make({
  id: 'syringe',
  name: 'Syringe',
  category: 'health',
  tags: ['injection', 'vaccine', 'needle', 'shot', 'medical'],
  layers: [
    { lines: seg(sy(-3.6, 0), sy(-9.4, 0)) + seg(sy(4.9, -3.6), sy(4.9, 3.6)), w: 1.6 },
    { part: 'rod', lines: seg(sy(4.9, 0), sy(8.4, 0)) + seg(sy(8.4, -2.5), sy(8.4, 2.5)), w: 2 },
    {
      part: 'barrel',
      shape: turnedRect(12 - 3.8, 12 - 2.6, 8.4, 5.2, 1, -45),
      marks: seg(sy(-1.6, -2.6), sy(-1.6, -0.9)) + seg(sy(0.6, -2.6), sy(0.6, -0.9)) + seg(sy(2.8, -2.6), sy(2.8, -0.9)),
      mw: 1.3,
      glint: seg(sy(-2.6, 1.4), sy(-0.4, 1.4)),
    },
    { part: 'drip', shape: circle(...sy(-10.9, 0), 0.95), accent: true, hidden: true },
  ],
  pivots: { rod: sy(4.9, 0), barrel: [12, 12], drip: sy(-10.9, 0) },
  motion: [
    { part: 'rod', prop: 'x', from: n(PUSH * Math.SQRT1_2), stiffness: 150, damping: 14 },
    { part: 'rod', prop: 'y', from: n(-PUSH * Math.SQRT1_2), stiffness: 150, damping: 14, hit: H.at({ pitch: 1, gain: 0.6 }) },
    M.flash('drip', { delay: 0.14 }),
    M.pop('drip', -0.7, { delay: 0.14, stiffness: 260, damping: 9, hit: H.at({ pitch: 1.4 }) }),
  ],
  sound: { material: 'drip', pitch: 1000, gain: 0.7 },
})

/* ---------- bandage (turned -45°) ---------- */
const bd = (x, y) => rot([x, y], -45)

export const bandage = /*#__PURE__*/ make({
  id: 'bandage',
  name: 'Bandage',
  category: 'health',
  tags: ['plaster', 'band aid', 'heal', 'first aid', 'fix'],
  layers: [
    {
      part: 'band',
      shape: turnedRect(2.6, 8.2, 18.8, 7.6, 3.8, -45),
      line: turnedRect(3.5, 9.1, 17, 5.8, 2.9, -45),
      marks: turnedRect(8.6, 9.5, 6.8, 5, 1, -45),
      mw: 1.3,
      dots: [[10.7, 11], [13.3, 11], [10.7, 13], [13.3, 13]].map((p) => circle(...bd(...p), 0.55)).join(''),
      glint: seg(bd(4.6, 10.2), bd(6.4, 9.6)),
    },
  ],
  pivots: { band: [12, 12] },
  motion: [
    M.pop('band', 0.3, { stiffness: 360, damping: 10, hit: H.at({ pitch: 1 }) }),
    M.swing('band', -10, { stiffness: 150, damping: 7 }),
  ],
  sound: { material: 'paper', pitch: 1400, gain: 0.7 },
})

/* ---------- stethoscope ---------- */
const BELL = [18.8, 11.4]

export const stethoscope = /*#__PURE__*/ make({
  id: 'stethoscope',
  name: 'Stethoscope',
  category: 'health',
  tags: ['doctor', 'medical', 'health', 'heartbeat', 'checkup'],
  root: 'steth',
  layers: [
    { lines: 'M6.4 3.6V8.2C6.4 10.9 8.2 12.8 10.2 12.8C12.2 12.8 14 10.9 14 8.2V3.6M10.2 12.8V15.8C10.2 18.6 12.2 20.6 14.8 20.6C17.4 20.6 18.8 18.6 18.8 16.4V14.4', w: 1.8 },
    { shape: circle(6.4, 3.2, 1.2) + circle(14, 3.2, 1.2), accent: true },
    { part: 'bell', shape: circle(...BELL, 3.1), line: circle(...BELL, 2.3), dots: circle(...BELL, 1), glint: arcLine(...BELL, 2.2, -165, -115) },
  ],
  pivots: { steth: [10.2, 12.8], bell: BELL },
  motion: [
    M.pop('bell', 0.3, { stiffness: 380, damping: 9, hit: H.at({ pitch: 1 }) }),
    { part: 'steth', prop: 'scale', kick: 0.6, stiffness: 380, damping: 10, delay: 0.17, hit: H.at({ pitch: 0.82, gain: 0.75 }) },
  ],
  sound: { material: 'thud', pitch: 300, gain: 0.8 },
})

/* ---------- first aid kit ---------- */
const plusPts = (cx, cy, a, h) => [
  [cx - h, cy - a], [cx + h, cy - a], [cx + h, cy - h], [cx + a, cy - h], [cx + a, cy + h], [cx + h, cy + h],
  [cx + h, cy + a], [cx - h, cy + a], [cx - h, cy + h], [cx - a, cy + h], [cx - a, cy - h], [cx - h, cy - h],
]

export const firstAid = /*#__PURE__*/ make({
  id: 'firstAid',
  name: 'First aid kit',
  category: 'health',
  tags: ['medical', 'kit', 'emergency', 'help', 'care'],
  root: 'kit',
  layers: [
    { part: 'grip', lines: 'M8.6 6.6V5.2C8.6 4.2 9.4 3.4 10.4 3.4H13.6C14.6 3.4 15.4 4.2 15.4 5.2V6.6', w: 1.8 },
    {
      part: 'box',
      shape: roundRect(2.6, 6.8, 18.8, 14, 3),
      line: roundRect(3.5, 7.7, 17, 12.2, 2.3),
      dots: roundedPolygon(plusPts(12, 13.8, 3.6, 1.35), 0.5),
      glint: 'M4 13V10.8C4 9.6 4.6 8.7 5.6 8.3',
    },
  ],
  pivots: { kit: [12, 20.8], grip: [12, 6.6] },
  motion: [
    M.hop('kit', -2.2, { stiffness: 160, damping: 8, hit: H.at({ pitch: 1, gain: 0.6 }) }),
    { part: 'kit', prop: 'scaleY', kick: -0.06, stiffness: 300, damping: 9, delay: 0.14, hit: H.at({ pitch: 0.85 }) },
    M.swing('grip', 16, { stiffness: 140, damping: 5, delay: 0.04 }),
  ],
  sound: { material: 'latch', pitch: 1100, gain: 0.7 },
})

/* ---------- dna ---------- */
const RUNGS = [5.45, 9.35, 14.65, 18.55]

export const dna = /*#__PURE__*/ make({
  id: 'dna',
  name: 'DNA',
  category: 'science',
  tags: ['genetics', 'biology', 'helix', 'gene', 'science'],
  root: 'helix',
  layers: [
    ...RUNGS.map((y, i) => ({
      part: 'g' + (i + 1),
      shape: roundRect(8.4, n(y - 0.85), 7.2, 1.7, 0.85),
      line: `M9.2 ${y}H14.8`,
      glint: i === 0 ? `M9.6 ${n(y - 0.2)}H11` : undefined,
    })),
    {
      lines: 'M7 2.6C7 7.4 17 7.4 17 12C17 16.6 7 16.6 7 21.4M17 2.6C17 7.4 7 7.4 7 12C7 16.6 17 16.6 17 21.4',
      w: 2,
    },
  ],
  pivots: { helix: [12, 12], g1: [12, 5.45], g2: [12, 9.35], g3: [12, 14.65], g4: [12, 18.55] },
  motion: [
    { part: 'helix', prop: 'scaleX', from: -2, stiffness: 90, damping: 11, hit: H.at({ pitch: 1 }) },
    ...RUNGS.map((_, i) => M.stretchX('g' + (i + 1), -0.7, { delay: 0.05 + i * 0.05, stiffness: 300, damping: 10 })),
    tick('helix', 0.2, 1.5, 0.6),
  ],
  sound: { material: 'chime', pitch: 990, gain: 0.55 },
})

/* ---------- microscope ---------- */
const TUBE_C = [9.8, 7.6]
const tb = (x, y) => rot([TUBE_C[0] + x, TUBE_C[1] + y], 26, ...TUBE_C)

export const microscope = /*#__PURE__*/ make({
  id: 'microscope',
  name: 'Microscope',
  category: 'science',
  tags: ['lab', 'science', 'research', 'biology', 'zoom'],
  root: 'scope',
  layers: [
    { lines: 'M5 15.4H12.2M15.8 19.2V16.8C15.8 13.8 14.6 11.6 12.4 10.2', w: 2 },
    { part: 'base', shape: roundRect(4.2, 18.8, 15.6, 2.8, 1.4), line: 'M5.2 20.2H18.8' },
    { part: 'tube', shape: roundedPolygon([[-1.8, -5], [1.8, -5], [1.8, 4], [-1.8, 4]].map((q) => tb(...q)), 1), lines: seg(tb(0, 4.6), tb(0, 6)), w: 1.8, glint: seg(tb(-0.8, -2.8), tb(-0.8, -0.6)) },
  ],
  pivots: { scope: [12, 21], tube: TUBE_C },
  motion: [
    { part: 'tube', prop: 'y', kick: -1.4, stiffness: 140, damping: 8, hit: H.at({ pitch: 1 }) },
    { part: 'tube', prop: 'x', kick: 0.7, stiffness: 140, damping: 8 },
    tick('scope', 0.08, 1.1, 0.5),
    tick('scope', 0.16, 1.2, 0.45),
    M.pop('base', -0.05, { stiffness: 300, damping: 10, delay: 0.1 }),
  ],
  sound: { material: 'ratchet', pitch: 1400, gain: 0.45 },
})

/* ---------- flask ---------- */
const FLASK_PTS = [[9.6, 6.6], [14.4, 6.6], [14.4, 10.6], [20.4, 20.8], [3.6, 20.8], [9.6, 10.6]]

export const flask = /*#__PURE__*/ make({
  id: 'flask',
  name: 'Flask',
  category: 'science',
  tags: ['lab', 'chemistry', 'experiment', 'beaker', 'potion'],
  root: 'flask',
  layers: [
    { part: 'bub', shape: circle(11.2, 3.6, 1.1) + circle(13.6, 1.9, 0.75), accent: true, hidden: true },
    { lines: 'M8.6 6.6H15.4', w: 1.8 },
    {
      part: 'glass',
      shape: roundedPolygon(FLASK_PTS, 1.6),
      line: roundedPolygon([[10.5, 7.5], [13.5, 7.5], [13.5, 10.9], [19.1, 19.9], [4.9, 19.9], [10.5, 10.9]], 1.1),
      marks: 'M7.6 15.6C9 14.8 10.4 16.4 12 15.6C13.6 14.8 15 16.4 16.4 15.6',
      mw: 1.4,
      glint: 'M6.6 17.6L8.6 14.2',
    },
  ],
  pivots: { flask: [12, 20.8], bub: [12, 3] },
  motion: [
    M.swing('flask', 7, { stiffness: 140, damping: 6 }),
    { part: 'bub', prop: 'opacity', rest: 0, from: 1.5, stiffness: 60, damping: 14, clamp: [0, 1], delay: 0.06 },
    M.fromY('bub', 4, { delay: 0.06, stiffness: 60, damping: 12, hit: H.at({ pitch: 1 }) }),
    tick('bub', 0.18, 1.33, 0.7),
  ],
  sound: { material: 'bubble', pitch: 600, gain: 0.75 },
})

/* ---------- atom ---------- */
const ELECTRON = pt(12, 12, 9.4, -60)

export const atom = /*#__PURE__*/ make({
  id: 'atom',
  name: 'Atom',
  category: 'science',
  tags: ['science', 'physics', 'nuclear', 'react', 'energy'],
  layers: [
    { part: 'orbits', lines: [0, 60, 120].map((d) => tiltEllipse(12, 12, 9.4, 3.5, d)).join(''), w: 1.5, shape: circle(...ELECTRON, 1.4), accent: true },
    { part: 'core', shape: circle(12, 12, 2.4), line: circle(12, 12, 1.6), glint: arcLine(12, 12, 1.5, -160, -110) },
  ],
  pivots: { orbits: [12, 12], core: [12, 12] },
  motion: [
    M.spin('orbits', -180, { stiffness: 36, damping: 9, hit: H.at({ pitch: 1 }) }),
    M.pop('core', 0.5, { stiffness: 300, damping: 7, delay: 0.05, hit: H.at({ pitch: 1.5, gain: 0.6 }) }),
  ],
  sound: { material: 'zap', pitch: 900, gain: 0.45 },
})

/* ---------- magnet (drawn opening up, turned 45°) ---------- */
const MG = lean(45, 0.95, 10.2, 13.2)
const PULL = MG.at(0, -10.2)

export const magnet = /*#__PURE__*/ make({
  id: 'magnet',
  name: 'Magnet',
  category: 'science',
  tags: ['attract', 'pull', 'physics', 'force', 'lead'],
  root: 'mag',
  layers: [
    {
      part: 'u',
      shape: MG.path('M-6 -3.4L-6 0A6 6 0 0 0 6 0L6 -3.4L2.8 -3.4L2.8 0A2.8 2.8 0 0 1 -2.8 0L-2.8 -3.4Z'),
      glint: MG.path('M-4.8 0.8A4.8 4.8 0 0 0 -3.2 3.6'),
    },
    {
      part: 'tips',
      shape: MG.poly([[-6, -7.2], [-2.8, -7.2], [-2.8, -4.3], [-6, -4.3]], 0.6) + MG.poly([[2.8, -7.2], [6, -7.2], [6, -4.3], [2.8, -4.3]], 0.6),
      accent: true,
    },
    { part: 'bit', shape: circle(...PULL, 1.25), line: circle(...PULL, 0.5), accent: true },
  ],
  pivots: { mag: MG.at(0, 0), bit: PULL },
  motion: [
    { part: 'bit', prop: 'x', from: 1.8, stiffness: 300, damping: 15 },
    { part: 'bit', prop: 'y', from: -1.8, stiffness: 300, damping: 15 },
    M.pop('bit', -0.4, { stiffness: 300, damping: 12 }),
    tick('bit', 0.09, 1, 1),
    M.swing('mag', -6, { stiffness: 200, damping: 7, delay: 0.09 }),
  ],
  sound: { material: 'metal', pitch: 1200, gain: 0.55 },
})

/* ---------- hammer (drawn upright, leaned 45°) ---------- */
const HM = lean(45, 1.05, 11.15, 12.5)
const HM_GRIP = HM.at(0, 8.2)

export const hammer = /*#__PURE__*/ make({
  id: 'hammer',
  name: 'Hammer',
  category: 'tools',
  tags: ['build', 'tool', 'fix', 'construct', 'diy'],
  root: 'hammer',
  layers: [
    { part: 'handle', shape: HM.poly([[-1.3, -2.2], [1.3, -2.2], [1.5, 9.4], [-1.5, 9.4]], 1.3), line: HM.seg([0, -1.4], [0, 8.6]), accent: true },
    {
      part: 'head',
      shape: HM.poly([[-6, -6.2], [3.4, -6.6], [3.4, -7.2], [6, -7.2], [6, -2], [3.4, -2], [3.4, -2.6], [-3.2, -2.6]], 0.6),
      line: HM.poly([[-5, -5.5], [3.4, -5.8], [3.4, -6.4], [5.2, -6.4], [5.2, -2.8], [3.4, -2.8], [3.4, -3.4], [-3, -3.4]], 0.4),
      glint: HM.seg([-3.8, -5.6], [1.6, -5.8]),
    },
  ],
  pivots: { hammer: HM_GRIP },
  motion: [{ part: 'hammer', prop: 'rotate', from: -28, stiffness: 260, damping: 9, hit: H.land(2, 0.35) }],
  sound: { material: 'tin', pitch: 760, gain: 0.75 },
})

/* ---------- wrench (drawn upright, leaned -45°) ---------- */
const WR = lean(-45, 1.14, 12.1, 12.1)
const WR_HEAD = WR.at(0, -5.6)

export const wrench = /*#__PURE__*/ make({
  id: 'wrench',
  name: 'Wrench',
  category: 'tools',
  tags: ['spanner', 'tool', 'fix', 'settings', 'repair'],
  layers: [
    {
      part: 'wrench',
      shape: WR.path('M-1.5 8L-1.5 -1.89A4 4 0 0 1 -1.6 -9.27L-1.6 -6.4A1.6 1.6 0 0 0 1.6 -6.4L1.6 -9.27A4 4 0 0 1 1.5 -1.89L1.5 8A1.5 1.5 0 0 1 -1.5 8Z'),
      dots: circle(...WR.at(0, 6.2), 0.8),
      glint: WR.path('M-3.3 -4.4A3.4 3.4 0 0 1 -2.6 -7.4'),
    },
  ],
  pivots: { wrench: WR_HEAD },
  motion: [M.swing('wrench', 22, { stiffness: 110, damping: 6, hit: H.ends(3, 0.3) })],
  sound: { material: 'metal', pitch: 820, gain: 0.6 },
})

/* ---------- screwdriver (drawn upright, leaned 45°) ---------- */
const SD = lean(45, 1.05, 11.29, 12.71)

export const screwdriver = /*#__PURE__*/ make({
  id: 'screwdriver',
  name: 'Screwdriver',
  category: 'tools',
  tags: ['tool', 'fix', 'repair', 'screw', 'diy'],
  root: 'sd',
  layers: [
    { lines: SD.seg([0, 0.4], [0, 8]), w: 1.9 },
    { shape: SD.poly([[-1.2, 7.6], [1.2, 7.6], [0.7, 9.8], [-0.7, 9.8]], 0.4) + SD.poly([[-1.3, -1.4], [1.3, -1.4], [1.3, 0.8], [-1.3, 0.8]], 0.5), accent: true },
    {
      part: 'grip',
      shape: SD.poly([[-2.6, -10.2], [2.6, -10.2], [2.6, -4], [1.5, -2.2], [-1.5, -2.2], [-2.6, -4]], 2.2),
      line: SD.poly([[-1.8, -9.1], [1.8, -9.1], [1.8, -4.2], [1, -3.1], [-1, -3.1], [-1.8, -4.2]], 0.9),
      marks: SD.seg([0, -8.2], [0, -4.8]),
      mw: 1.1,
      glint: SD.seg([-1.7, -8.2], [-1.7, -6]),
    },
  ],
  pivots: { sd: SD.at(0, 0), grip: SD.at(0, -5.6) },
  motion: [
    { part: 'sd', prop: 'x', kick: -1.2, stiffness: 300, damping: 10, hit: H.at({ pitch: 1 }) },
    { part: 'sd', prop: 'y', kick: 1.2, stiffness: 300, damping: 10 },
    M.swing('grip', 10, { stiffness: 400, damping: 6 }),
    tick('sd', 0.1, 1.12, 0.7),
    tick('sd', 0.2, 1.26, 0.6),
  ],
  sound: { material: 'ratchet', pitch: 1100, gain: 0.6 },
})

/* ---------- toolbox ---------- */
export const toolbox = /*#__PURE__*/ make({
  id: 'toolbox',
  name: 'Toolbox',
  category: 'tools',
  tags: ['tools', 'kit', 'repair', 'workshop', 'maintenance'],
  layers: [
    {
      part: 'base',
      shape: roundRect(2.4, 12.6, 19.2, 8.4, 2.4),
      line: roundRect(3.3, 13.5, 17.4, 6.6, 1.7),
      dots: roundRect(10.3, 14.2, 3.4, 2.2, 0.7),
      glint: 'M3.8 17.4V16C3.8 15.1 4.3 14.4 5.1 14.1',
    },
    {
      part: 'lid',
      shape: roundedPolygon([[5.2, 7.4], [18.8, 7.4], [21.6, 11.6], [2.4, 11.6]], 1.2),
      line: roundedPolygon([[5.8, 8.3], [18.2, 8.3], [20, 10.8], [4, 10.8]], 0.7),
      lines: 'M8.6 7.2V5.4C8.6 4.6 9.2 4 10 4H14C14.8 4 15.4 4.6 15.4 5.4V7.2',
      w: 1.8,
      accent: true,
    },
  ],
  pivots: { lid: [2.6, 11.6], base: [12, 21] },
  motion: [
    { part: 'lid', prop: 'rotate', from: -22, stiffness: 220, damping: 12, hit: H.land(1, 0.4) },
    M.hop('base', 0.7, { stiffness: 420, damping: 10, delay: 0.1 }),
  ],
  sound: { material: 'latch', pitch: 640, gain: 0.8 },
})

/* ---------- paint roller ---------- */
export const paintRoller = /*#__PURE__*/ make({
  id: 'paintRoller',
  name: 'Paint roller',
  category: 'tools',
  tags: ['paint', 'decorate', 'renovate', 'wall', 'design'],
  root: 'roller',
  layers: [
    { lines: 'M18.2 6.3H20C20.8 6.3 21.4 6.9 21.4 7.7V10.4C21.4 11.2 20.8 11.8 20 11.8H13.4C12.6 11.8 12 12.4 12 13.2V14.6', w: 1.8 },
    { part: 'grip', shape: roundRect(10.3, 14.6, 3.4, 7, 1.7), line: 'M12 15.6V20.6', accent: true },
    {
      part: 'drum',
      shape: roundRect(2.6, 3, 15.6, 6.6, 2.4),
      line: roundRect(3.5, 3.9, 13.8, 4.8, 1.7),
      marks: 'M6.6 5.2V7.4M10.4 5.2V7.4M14.2 5.2V7.4',
      mw: 1.3,
      glint: 'M4 7.2V5.8C4 5.2 4.3 4.7 4.8 4.5',
    },
  ],
  pivots: { roller: [12, 21.6], drum: [10.4, 6.3] },
  motion: [
    { part: 'roller', prop: 'x', kick: -2.6, stiffness: 120, damping: 6, hit: H.ends(2, 0.4) },
    { part: 'roller', prop: 'rotate', kick: 5, stiffness: 120, damping: 6 },
    M.stretchY('drum', -0.12, { stiffness: 300, damping: 7 }),
  ],
  sound: { material: 'drip', pitch: 640, gain: 0.65 },
})

/* ---------- bucket ---------- */
export const bucket = /*#__PURE__*/ make({
  id: 'bucket',
  name: 'Bucket',
  category: 'tools',
  tags: ['pail', 'water', 'clean', 'fill', 'paint'],
  root: 'pail',
  layers: [
    { lines: 'M4 8.4C4 4.6 7.6 2.6 12 2.6C16.4 2.6 20 4.6 20 8.4', w: 1.8 },
    {
      part: 'body',
      shape: roundedPolygon([[3, 8.4], [21, 8.4], [18.8, 20.8], [5.2, 20.8]], 1.5),
      line: roundedPolygon([[4.1, 9.3], [19.9, 9.3], [18, 19.9], [6, 19.9]], 1),
      marks: 'M5.2 12.4H18.8',
      mw: 1.4,
      glint: 'M5.6 17.4L5.1 14.6',
    },
  ],
  pivots: { pail: [12, 2.6], body: [12, 8.4] },
  motion: [
    M.swing('pail', 12, { stiffness: 80, damping: 5, hit: H.ends(2, 0.35) }),
    { part: 'body', prop: 'scaleY', kick: -0.12, stiffness: 300, damping: 8 },
  ],
  sound: { material: 'tin', pitch: 600, gain: 0.7 },
})

/* ---------- timer (stopwatch) ---------- */
const TM = [12, 13.4]

export const timer = /*#__PURE__*/ make({
  id: 'timer',
  name: 'Timer',
  category: 'tools',
  tags: ['stopwatch', 'time', 'countdown', 'speed', 'lap'],
  root: 'watch',
  layers: [
    { lines: 'M12 4.4V5.2M18.4 6.6L19.6 5.4', w: 2 },
    { part: 'crown', shape: roundRect(9.8, 2.2, 4.4, 2.2, 1.1), line: 'M10.9 3.3H13.1', accent: true },
    { part: 'case', shape: circle(...TM, 8.2) + circle(...TM, 5.9), rule: 'evenodd', line: circle(...TM, 7.2), glint: arcLine(...TM, 7.2, -165, -125) },
    { part: 'hand', lines: 'M12 13.4V9.4', w: 2, shape: circle(...TM, 1.2), line: circle(...TM, 0.4), accent: true },
  ],
  pivots: { watch: [12, 13.4], crown: [12, 4.4], hand: TM },
  motion: [
    M.hop('crown', 0.9, { stiffness: 500, damping: 12, hit: H.at({ pitch: 1 }) }),
    M.spin('hand', -270, { stiffness: 34, damping: 10, delay: 0.04 }),
    tick('hand', 0.12, 1.06, 0.5),
    tick('hand', 0.22, 1.06, 0.45),
    tick('hand', 0.32, 1.06, 0.4),
    M.pop('watch', 0.05, { stiffness: 380, damping: 10 }),
  ],
  sound: { material: 'click', pitch: 1400, gain: 0.55 },
})

/* ---------- infinity: a ribbon traced along a lemniscate ---------- */
const lemni = (t) => {
  const d = 1 + Math.sin(t) ** 2
  return [12 + (8.8 * Math.cos(t)) / d, 12 + (12.4 * Math.sin(t) * Math.cos(t)) / d]
}
/** One loop of the ribbon, from t0 to t1, half-width h (the two loops overlap where they cross). */
const lobe = (t0, t1, h, steps = 36) => {
  const side = (sign) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const t = t0 + ((t1 - t0) * i) / steps
      const [x, y] = lemni(t)
      const [ax, ay] = lemni(t - 0.001)
      const [bx, by] = lemni(t + 0.001)
      const l = Math.hypot(bx - ax, by - ay)
      return [n(x - (sign * h * (by - ay)) / l), n(y + (sign * h * (bx - ax)) / l)]
    })
  const pts = [...side(1), ...side(-1).reverse()]
  return 'M' + pts.map((q) => q.join(' ')).join('L') + 'Z'
}
const INF_LINE =
  'M' + Array.from({ length: 73 }, (_, i) => lemni((i * Math.PI * 2) / 72).map(n).join(' ')).join('L') + 'Z'

export const infinity = /*#__PURE__*/ make({
  id: 'infinity',
  name: 'Infinity',
  category: 'science',
  tags: ['forever', 'loop', 'endless', 'unlimited', 'repeat'],
  root: 'inf',
  layers: [
    {
      part: 'ribbon',
      shape: lobe(-Math.PI / 2 - 0.25, Math.PI / 2 + 0.25, 1.3) + lobe(Math.PI / 2 - 0.25, (3 * Math.PI) / 2 + 0.25, 1.3),
      line: INF_LINE,
      glint: 'M4.6 10.6C5 9.4 5.8 8.6 6.8 8.2',
    },
  ],
  pivots: { inf: [12, 12] },
  motion: [
    { part: 'inf', prop: 'scaleX', from: -2, stiffness: 70, damping: 10, hit: H.at({ pitch: 1 }) },
    M.pop('ribbon', -0.12, { stiffness: 160, damping: 8 }),
    tick('inf', 0.26, 1.5, 0.5),
  ],
  sound: { material: 'chime', pitch: 880, gain: 0.55 },
})

export const setL = [
  film, clapper, radio, tv, speaker, guitar, piano, drum, vinyl, cassette, projector, tablet, router, satellite, antenna,
  bluetooth, sdCard, mouse, vr, drone, banknote, piggyBank, chartLine, percent, scale, safe, unlock, pill, syringe, bandage,
  stethoscope, firstAid, dna, microscope, flask, atom, magnet, hammer, wrench, screwdriver, toolbox, paintRoller, bucket, timer, infinity,
]
