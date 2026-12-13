/* Set G: communication, people, faces and identity. Built with the icon factory (see _make.js). */
import { make, M, H } from './_make.js'
import { circle, ellipse, roundRect, roundedPolygon, starPoints, sparkle, scaleAbs } from './_kit.js'

const n = (v) => +v.toFixed(2)
/** Rotates a point about (cx, cy). */
const rot = ([x, y], deg, cx = 12, cy = 12) => {
  const a = (deg * Math.PI) / 180
  return [n(cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a)), n(cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a))]
}
/**
 * Maps every point of an absolute path (M L H V C Q S T Z; H and V become L).
 * Paths with other commands (arcs, relative ones) are returned unchanged, so it never throws at import.
 */
const mapAbs = (d, f) => {
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?/g)
  if (tokens.some((tk) => /[A-Za-z]/.test(tk) && !/[MLHVCQSTZ]/.test(tk))) return d
  let out = ''
  let cmd = ''
  let nums = []
  let cx = 0
  let cy = 0
  let sx = 0
  let sy = 0
  const pt = (x, y) => {
    const [a, b] = f([x, y])
    return `${n(a)} ${n(b)}`
  }
  const flush = () => {
    if (cmd === 'H' || cmd === 'V') {
      out += 'L' + nums.map((v) => (cmd === 'H' ? ((cx = v), pt(v, cy)) : ((cy = v), pt(cx, v)))).join(' ')
    } else if (cmd) {
      const pts = []
      for (let i = 0; i + 1 < nums.length; i += 2) pts.push(pt(nums[i], nums[i + 1]))
      if (nums.length >= 2) {
        cx = nums[nums.length - 2]
        cy = nums[nums.length - 1]
      }
      if (cmd === 'M') {
        sx = nums[0]
        sy = nums[1]
      }
      if (cmd === 'Z') {
        cx = sx
        cy = sy
      }
      out += cmd + pts.join(' ')
    }
    nums = []
  }
  for (const tk of tokens) {
    if (/[A-Za-z]/.test(tk)) {
      flush()
      cmd = tk
    } else nums.push(+tk)
  }
  flush()
  return out
}
/** Rotates an absolute path about (cx, cy), then moves it by (dx, dy). */
const rotAbs = (d, deg, cx = 12, cy = 12, dx = 0, dy = 0) =>
  mapAbs(d, (p) => {
    const [x, y] = rot(p, deg, cx, cy)
    return [x + dx, y + dy]
  })
/** Mirrors an absolute path left to right about x = c. */
const mirror = (d, c = 12) => mapAbs(d, ([x, y]) => [2 * c - x, y])
/** A small plus: how a sparkle reads in the outline style. */
const twinkle = (cx, cy, s) => `M${n(cx)} ${n(cy - s)}V${n(cy + s)}M${n(cx - s)} ${n(cy)}H${n(cx + s)}`
/** A short highlight arc in the top-left of a circle. */
const glintC = (cx, cy, r, a0 = 200, a1 = 248) => {
  const g = r * 0.64
  const p = (a) => [n(cx + Math.cos((a * Math.PI) / 180) * g), n(cy + Math.sin((a * Math.PI) / 180) * g)]
  const [x0, y0] = p(a0)
  const [x1, y1] = p(a1)
  return `M${x0} ${y0}A${n(g)} ${n(g)} 0 0 1 ${x1} ${y1}`
}
/** A stroke-like filled capsule from (x1, y1) to (x2, y2), radius r. */
const capsule = (x1, y1, x2, y2, r) => {
  const l = Math.hypot(x2 - x1, y2 - y1)
  const nx = (-(y2 - y1) / l) * r
  const ny = ((x2 - x1) / l) * r
  const p = (x, y) => `${n(x)} ${n(y)}`
  return `M${p(x1 + nx, y1 + ny)}L${p(x2 + nx, y2 + ny)}A${n(r)} ${n(r)} 0 0 0 ${p(x2 - nx, y2 - ny)}L${p(x1 - nx, y1 - ny)}A${n(r)} ${n(r)} 0 0 0 ${p(x1 + nx, y1 + ny)}Z`
}
/** A rounded rectangle centred on (cx, cy), turned by deg. */
const rotRect = (cx, cy, w, h, deg, r = 0.5) =>
  roundedPolygon(
    [[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2, cy + h / 2], [cx - w / 2, cy + h / 2]].map((p) => rot(p, deg, cx, cy)),
    r,
  )
/** A four-pointed sparkle with fuller sides than the kit's (k: how far the sides bulge). */
const fatSparkle = (cx, cy, s, k = 0.3) => {
  const q = s * k
  const p = (x, y) => `${n(x)} ${n(y)}`
  return (
    `M${p(cx, cy - s)}Q${p(cx + q, cy - q)} ${p(cx + s, cy)}Q${p(cx + q, cy + q)} ${p(cx, cy + s)}` +
    `Q${p(cx - q, cy + q)} ${p(cx - s, cy)}Q${p(cx - q, cy - q)} ${p(cx, cy - s)}Z`
  )
}
/** Faces share one round head. */
const FACE = circle(12, 12, 9.4)
const FACE_LINE = circle(12, 12, 8.6)
/** Highlight for faces with brows: low on the left edge, clear of the features. */
const FACE_GLINT = 'M4.8 13.8C4.7 12.2 5 10.8 5.6 9.6'

/* ---------- square message bubble ---------- */
const SQ_BUBBLE =
  'M6 3.4H18C19.5 3.4 20.6 4.5 20.6 6V14.2C20.6 15.7 19.5 16.8 18 16.8H10.4L6.6 19.9C5.9 20.4 5 20 5 19.2V16.6C4 16.2 3.4 15.3 3.4 14.2V6C3.4 4.5 4.5 3.4 6 3.4Z'

export const messageSquare = /*#__PURE__*/ make({
  id: 'messageSquare',
  name: 'Message',
  category: 'communication',
  tags: ['comment', 'reply', 'text', 'feedback', 'note'],
  layers: [
    {
      part: 'bubble',
      shape: SQ_BUBBLE,
      line: scaleAbs(SQ_BUBBLE, 0.94, 12, 11.6),
      marks: 'M7.6 8.2H16.4M7.6 11.8H13.2',
      mw: 1.6,
      glint: 'M5.5 10.4V7.2C5.5 6.4 6 5.8 6.7 5.6',
    },
  ],
  pivots: { bubble: [5.6, 19.6] },
  motion: [
    M.pop('bubble', -0.25, { stiffness: 300, damping: 10, hit: H.start }),
    M.swing('bubble', -7, { stiffness: 160, damping: 6 }),
  ],
  sound: { material: 'pop', pitch: 760, gain: 0.75 },
})

/* ---------- two message bubbles ---------- */
const MSG_FRONT =
  'M5.2 8.6H12.8C14.2 8.6 15.4 9.8 15.4 11.2V15.4C15.4 16.8 14.2 18 12.8 18H9.2L6 20.6C5.4 21.1 4.6 20.7 4.6 20V17.9C3.4 17.6 2.6 16.6 2.6 15.4V11.2C2.6 9.8 3.8 8.6 5.2 8.6Z'
/** The back bubble, traced around the front one with a small gap. */
const MSG_BACK =
  'M11.2 2.8H18.8A2.6 2.6 0 0 1 21.4 5.4V9.8A2.6 2.6 0 0 1 18.8 12.4H17.6C17 12.4 16.6 12 16.6 11.4V11.2' +
  'A3.8 3.8 0 0 0 12.8 7.4H9.6C9 7.4 8.6 7 8.6 6.4V5.4A2.6 2.6 0 0 1 11.2 2.8Z'

export const messages = /*#__PURE__*/ make({
  id: 'messages',
  name: 'Messages',
  category: 'communication',
  tags: ['chat', 'conversation', 'talk', 'thread', 'dm'],
  layers: [
    {
      part: 'back',
      shape: MSG_BACK,
      line: 'M9.5 6.4V5.4C9.5 4.5 10.3 3.7 11.2 3.7H18.8C19.7 3.7 20.5 4.5 20.5 5.4V9.8C20.5 10.7 19.7 11.5 18.8 11.5H18',
      glint: 'M11 4.7H14.4',
    },
    { part: 'front', shape: MSG_FRONT, marks: 'M6.2 12.2H11.8M6.2 14.8H9.6', mw: 1.5, glint: 'M4.6 14.4V11.6C4.6 11.1 4.9 10.7 5.4 10.6' },
  ],
  pivots: { front: [4.6, 20.4], back: [19.4, 12.4] },
  motion: [
    M.pop('front', -0.22, { stiffness: 300, damping: 10, hit: H.start }),
    M.swing('front', -6, { stiffness: 160, damping: 6 }),
    M.hop('back', -2.6, { stiffness: 200, damping: 8, delay: 0.12, hit: H.land(1, 0.3) }),
  ],
  sound: { material: 'bubble', pitch: 600, gain: 0.75 },
})

/* ---------- inbox ---------- */
const TRAY =
  'M5.6 11.4H18.4C19 11.4 19.5 11.8 19.7 12.3L21.2 16.4V18.6C21.2 19.7 20.3 20.6 19.2 20.6H4.8C3.7 20.6 2.8 19.7 2.8 18.6V16.4L4.3 12.3C4.5 11.8 5 11.4 5.6 11.4Z'

export const inbox = /*#__PURE__*/ make({
  id: 'inbox',
  name: 'Inbox',
  category: 'communication',
  tags: ['mail', 'messages', 'tray', 'received', 'incoming'],
  layers: [
    { part: 'letter', shape: roundRect(7, 2.6, 10, 7.4, 1.4), marks: 'M9.4 5.2H14.6M9.4 7.4H12.6', mw: 1.3, glint: 'M8.3 8.4V4.8' },
    {
      part: 'tray',
      shape: TRAY,
      line: scaleAbs(TRAY, 0.94, 12, 16),
      marks: 'M3.4 16.2H8L9.2 17.8H14.8L16 16.2H20.6',
      glint: 'M5.2 14.4L5.8 12.9',
    },
  ],
  pivots: { letter: [12, 10], tray: [12, 20.6] },
  motion: [
    M.fromY('letter', -5, { stiffness: 170, damping: 12, hit: H.land(1, 0.3) }),
    { part: 'letter', prop: 'opacity', from: -0.8, stiffness: 60, damping: 12, clamp: [0, 1] },
    { part: 'tray', prop: 'scaleY', kick: -0.12, stiffness: 300, damping: 9, delay: 0.14 },
  ],
  sound: { material: 'paper', pitch: 700, gain: 0.8 },
})

/* ---------- archive box ---------- */
const ARCHIVE_BOX = 'M4.8 10.2H19.2C19.5 10.2 19.8 10.5 19.8 10.8V17.8C19.8 19.4 18.6 20.6 17 20.6H7C5.4 20.6 4.2 19.4 4.2 17.8V10.8C4.2 10.5 4.5 10.2 4.8 10.2Z'

export const archive = /*#__PURE__*/ make({
  id: 'archive',
  name: 'Archive',
  category: 'communication',
  tags: ['box', 'store', 'storage', 'backup', 'old'],
  layers: [
    { part: 'box', shape: ARCHIVE_BOX, marks: 'M9.8 13.6H14.2', mw: 1.8, glint: 'M6.2 17.4V12.6' },
    { part: 'lid', shape: roundRect(2.6, 3.4, 18.8, 5.2, 1.6), glint: 'M4.6 5.4H8' },
  ],
  pivots: { lid: [3.6, 8.6], box: [12, 20.6] },
  motion: [
    M.hop('lid', -3, { stiffness: 150, damping: 8, hit: H.land(1, 0.3) }),
    M.swing('lid', -8, { stiffness: 140, damping: 7 }),
    { part: 'box', prop: 'scaleY', kick: -0.1, stiffness: 300, damping: 9, delay: 0.16 },
  ],
  sound: { material: 'wood', pitch: 520, gain: 0.8 },
})

/* ---------- at sign ---------- */
export const at = /*#__PURE__*/ make({
  id: 'at',
  name: 'At',
  category: 'communication',
  tags: ['mention', 'email', 'address', 'handle', 'username'],
  root: 'at',
  layers: [
    {
      part: 'swirl',
      lines: 'M15.6 8.4V13.2C15.6 14.8 16.5 15.8 17.8 15.8C19.4 15.8 20.6 14.4 20.6 12C20.6 7.2 16.8 3.4 12 3.4C7.2 3.4 3.4 7.2 3.4 12C3.4 16.8 7.2 20.6 12 20.6C13.8 20.6 15.4 20 16.6 19.2',
      w: 2,
    },
    { part: 'ring', lines: circle(12, 12, 3.6), w: 2 },
  ],
  pivots: { at: [12, 12], ring: [12, 12] },
  motion: [
    M.spin('at', -120, { stiffness: 50, damping: 9, hit: H.land(1, 0.3) }),
    M.pop('ring', -0.4, { stiffness: 260, damping: 8, delay: 0.06 }),
  ],
  sound: { material: 'pluck', pitch: 880, gain: 0.7 },
})

/* ---------- hash ---------- */
export const hash = /*#__PURE__*/ make({
  id: 'hash',
  name: 'Hash',
  category: 'communication',
  tags: ['hashtag', 'channel', 'number', 'topic', 'tag'],
  root: 'hash',
  layers: [
    { part: 'bars', lines: 'M10 3.6L8 20.4M16 3.6L14 20.4', w: 2.1 },
    { part: 'rungs', lines: 'M4.4 8.8H19.8M4.2 15.2H19.6', w: 2.1 },
  ],
  pivots: { hash: [12, 20.4] },
  motion: [
    M.swing('hash', 12, { stiffness: 160, damping: 6, hit: H.ends(2, 0.3) }),
    M.nudge('rungs', 2.4, { stiffness: 220, damping: 6, delay: 0.05 }),
  ],
  sound: { material: 'click', pitch: 1200, gain: 0.65 },
})

/* ---------- megaphone ---------- */
const MEGA_TILT = (d) => rotAbs(d, -14, 11, 12, -0.5, 0.3)
const MEGA_HORN =
  'M5.8 9.6L14.8 4.6C16.2 3.8 17.6 4.7 17.8 6.3C18.1 8.2 18.3 10.1 18.3 12C18.3 13.9 18.1 15.8 17.8 17.7C17.6 19.3 16.2 20.2 14.8 19.4' +
  'L5.8 14.4C5.3 14.1 5 13.6 5 13V11C5 10.4 5.3 9.9 5.8 9.6Z'
const MEGA_CAP_PTS = [[2, 9.4], [4.1, 9.4], [4.1, 14.6], [2, 14.6]].map((p) => rot(p, -14, 11, 12)).map(([x, y]) => [n(x - 0.5), n(y + 0.3)])

export const megaphone = /*#__PURE__*/ make({
  id: 'megaphone',
  name: 'Megaphone',
  category: 'communication',
  tags: ['announce', 'broadcast', 'marketing', 'shout', 'campaign'],
  root: 'mega',
  layers: [
    { part: 'waves', lines: MEGA_TILT('M20.2 9.2C20.8 11 20.8 13 20.2 14.8M21.8 7.8C22.5 10.4 22.5 13.6 21.8 16.2'), w: 1.7, hidden: true },
    { shape: roundedPolygon(MEGA_CAP_PTS, 0.8), accent: true },
    { lines: MEGA_TILT('M9 16.2L10.2 20'), w: 2.2 },
    {
      part: 'horn',
      shape: MEGA_TILT(MEGA_HORN),
      line: MEGA_TILT(scaleAbs(MEGA_HORN, 0.95, 11.6, 12)),
      marks: MEGA_TILT('M15.4 6C15.9 8 16.1 10 16.1 12C16.1 14 15.9 16 15.4 18'),
      mw: 1.4,
      glint: MEGA_TILT('M7.6 10.8L11.4 8.7'),
    },
  ],
  pivots: { mega: [4.4, 13], horn: [6, 12.6], waves: [19, 9] },
  motion: [
    M.nudge('mega', -1.6, { stiffness: 300, damping: 8 }),
    M.swing('mega', -6, { stiffness: 160, damping: 6 }),
    M.pop('horn', 0.12, { stiffness: 380, damping: 8, hit: H.start }),
    M.flash('waves', { delay: 0.05 }),
    M.pop('waves', -0.5, { delay: 0.05, stiffness: 220, hit: H.at({ pitch: 1.25, gain: 0.6 }) }),
  ],
  sound: { material: 'tin', pitch: 480, gain: 0.8 },
})

/* ---------- podcast ---------- */
const POD_INNER = 'M7 4.8C6 5.8 5.6 6.9 5.6 8.2C5.6 9.5 6 10.6 7 11.6'
const POD_OUTER = 'M4.4 2.8C3 4.2 2.4 6.1 2.4 8.2C2.4 10.3 3 12.2 4.4 13.6'

export const podcast = /*#__PURE__*/ make({
  id: 'podcast',
  name: 'Podcast',
  category: 'communication',
  tags: ['audio', 'show', 'broadcast', 'episode', 'listen'],
  layers: [
    { part: 'outer', lines: POD_OUTER + mirror(POD_OUTER), w: 1.7 },
    { part: 'inner', lines: POD_INNER + mirror(POD_INNER), w: 1.7 },
    { lines: 'M12 13.8V20.6', w: 2 },
    { part: 'mic', shape: roundRect(9.2, 2.8, 5.6, 10.4, 2.8), marks: 'M10.6 6.4H13.4M10.6 9H13.4', mw: 1.3, glint: 'M10.4 10.6V6' },
  ],
  pivots: { outer: [12, 8.2], inner: [12, 8.2], mic: [12, 13.2] },
  motion: [
    M.stretchY('mic', -0.12, { stiffness: 280, damping: 9 }),
    M.pop('inner', -0.45, { stiffness: 220, damping: 8, delay: 0.02, hit: H.start }),
    M.pop('outer', -0.35, { stiffness: 200, damping: 8, delay: 0.1, hit: H.at({ pitch: 1.2, gain: 0.6 }) }),
  ],
  sound: { material: 'blip', pitch: 700, gain: 0.7 },
})

/* ---------- rss feed ---------- */
export const rss = /*#__PURE__*/ make({
  id: 'rss',
  name: 'Feed',
  category: 'communication',
  tags: ['rss', 'feed', 'subscribe', 'blog', 'news'],
  layers: [
    {
      part: 'tile',
      shape: roundRect(3, 3, 18, 18, 4.6),
      dots: circle(7.6, 16.4, 1.6),
      marks: 'M7.6 11.6A4.8 4.8 0 0 1 12.4 16.4M7.6 7A9.4 9.4 0 0 1 17 16.4',
      mw: 1.9,
      glint: 'M5.1 11.4V8.2C5.1 7 5.6 6 6.4 5.4',
    },
  ],
  pivots: { tile: [7.6, 16.4] },
  motion: [
    M.pop('tile', -0.2, { stiffness: 300, damping: 9, hit: H.start }),
    M.swing('tile', 8, { stiffness: 150, damping: 6 }),
  ],
  sound: { material: 'blip', pitch: 1000, gain: 0.65 },
})

/* ---------- share ---------- */
const SH_A = [17.2, 5.6]
const SH_B = [6.4, 12]
const SH_C = [17.2, 18.4]

export const share = /*#__PURE__*/ make({
  id: 'share',
  name: 'Share',
  category: 'communication',
  tags: ['send', 'social', 'network', 'connect', 'spread'],
  layers: [
    { part: 'links', lines: 'M9.5 10.2L14.1 7.4M9.5 13.8L14.1 16.6', w: 1.8 },
    { part: 'src', shape: circle(...SH_B, 3), glint: glintC(...SH_B, 3) },
    { part: 'a', shape: circle(...SH_A, 2.8), glint: glintC(...SH_A, 2.8) },
    { part: 'b', shape: circle(...SH_C, 2.8), glint: glintC(...SH_C, 2.8) },
  ],
  pivots: { links: SH_B, src: SH_B, a: SH_A, b: SH_C },
  motion: [
    M.pop('src', -0.3, { stiffness: 300, damping: 9, hit: H.start }),
    M.pop('links', -0.6, { stiffness: 200, damping: 10 }),
    M.pop('a', -0.6, { stiffness: 260, damping: 8, delay: 0.08, hit: H.at({ pitch: 1.25, gain: 0.6 }) }),
    M.pop('b', -0.6, { stiffness: 260, damping: 8, delay: 0.14, hit: H.at({ pitch: 1.5, gain: 0.55 }) }),
  ],
  sound: { material: 'pop', pitch: 820, gain: 0.7 },
})

/* ---------- contact card ---------- */
const CONTACT_BUST =
  circle(12, 7.8, 2.6) + 'M7.8 14.6C7.8 12.6 9.6 11.4 12 11.4C14.4 11.4 16.2 12.6 16.2 14.6C16.2 15 15.9 15.2 15.6 15.2H8.4C8.1 15.2 7.8 15 7.8 14.6Z'

export const contact = /*#__PURE__*/ make({
  id: 'contact',
  name: 'Contact',
  category: 'people',
  tags: ['person', 'profile', 'card', 'vcard', 'entry'],
  layers: [
    { part: 'card', shape: roundRect(4.4, 2.6, 15.2, 18.8, 3.4), dots: CONTACT_BUST, marks: 'M9.2 18.2H14.8', mw: 1.6, glint: 'M6.4 12V7.4C6.4 6.4 6.8 5.6 7.6 5.1' },
  ],
  pivots: { card: [12, 21.4] },
  motion: [
    { part: 'card', prop: 'scaleY', from: -0.85, stiffness: 150, damping: 9, hit: H.land(2, 0.3) },
    M.swing('card', 5, { stiffness: 140, damping: 6, delay: 0.08 }),
  ],
  sound: { material: 'paper', pitch: 950, gain: 0.75 },
})

/* ---------- address book ---------- */
export const addressBook = /*#__PURE__*/ make({
  id: 'addressBook',
  name: 'Address book',
  category: 'people',
  tags: ['contacts', 'directory', 'phonebook', 'people', 'list'],
  root: 'book',
  layers: [
    {
      part: 'cover',
      shape: roundRect(5.4, 2.6, 14.6, 18.8, 2.6),
      dots:
        circle(12.7, 9.2, 2.4) +
        'M8.9 15.6C8.9 13.7 10.5 12.6 12.7 12.6C14.9 12.6 16.5 13.7 16.5 15.6C16.5 15.9 16.3 16.2 15.9 16.2H9.5C9.1 16.2 8.9 15.9 8.9 15.6Z',
      lines: 'M3.4 7H7.2M3.4 12H7.2M3.4 17H7.2',
      w: 1.8,
      glint: 'M8.4 5.2H11.6',
    },
  ],
  pivots: { book: [5.4, 21.4] },
  motion: [
    M.swing('book', -10, { stiffness: 130, damping: 6, hit: H.ends(2, 0.3) }),
    M.hop('book', -1.6, { stiffness: 220, damping: 9 }),
  ],
  sound: { material: 'wood', pitch: 700, gain: 0.75 },
})

/* ---------- id card ---------- */
export const idCard = /*#__PURE__*/ make({
  id: 'idCard',
  name: 'ID card',
  category: 'people',
  tags: ['identity', 'badge', 'license', 'pass', 'member'],
  root: 'id',
  layers: [
    {
      part: 'card',
      shape: roundRect(2.6, 5.4, 18.8, 13.6, 2.6),
      dots:
        circle(8, 10.8, 1.9) +
        'M4.9 15.6C4.9 14 6.3 13.2 8 13.2C9.7 13.2 11.1 14 11.1 15.6C11.1 15.9 10.9 16.1 10.6 16.1H5.4C5.1 16.1 4.9 15.9 4.9 15.6Z',
      marks: 'M13.6 10.6H18.2M13.6 13.8H16.6',
      mw: 1.6,
      glint: 'M4.4 10V8.6C4.4 7.9 4.8 7.4 5.4 7.2',
    },
    { shape: roundRect(9.8, 3, 4.4, 3.4, 1.1), accent: true },
  ],
  pivots: { id: [12, 3.2] },
  motion: [M.swing('id', 10, { stiffness: 110, damping: 5, hit: H.ends(2, 0.3) })],
  sound: { material: 'click', pitch: 900, gain: 0.7 },
})

/* ---------- user in a circle ---------- */
export const userCircle = /*#__PURE__*/ make({
  id: 'userCircle',
  name: 'User circle',
  category: 'people',
  tags: ['avatar', 'profile', 'account', 'person', 'me'],
  layers: [
    {
      part: 'disc',
      shape: circle(12, 12, 9.4),
      line: circle(12, 12, 8.6),
      dots:
        circle(12, 9.6, 3.1) +
        'M6.4 17.8C7.6 15.8 9.6 14.8 12 14.8C14.4 14.8 16.4 15.8 17.6 17.8C16.2 19.3 14.2 20.2 12 20.2C9.8 20.2 7.8 19.3 6.4 17.8Z',
      glint: 'M5.2 10.6C5.6 8.6 6.8 6.9 8.4 5.9',
    },
  ],
  pivots: { disc: [12, 21.4] },
  motion: [
    M.hop('disc', -2.8, { stiffness: 180, damping: 8, hit: H.land(2, 0.3) }),
    M.swing('disc', -8, { stiffness: 140, damping: 6, delay: 0.04 }),
  ],
  sound: { material: 'bubble', pitch: 820, gain: 0.75 },
})

/* ---------- team of three ---------- */
const TEAM_SIDE_BODY = 'M2.2 17.6C2.2 15.4 3.5 13.8 5.3 13.8C5.9 13.8 6.5 14 7 14.3C6 15.5 5.4 16.9 5.3 18.4H3C2.6 18.4 2.2 18 2.2 17.6Z'
const TEAM_CENTER_BODY = 'M6.8 19.2C6.8 15.9 9.1 13 12 13C14.9 13 17.2 15.9 17.2 19.2C17.2 19.9 16.7 20.6 16 20.6H8C7.3 20.6 6.8 19.9 6.8 19.2Z'

export const team = /*#__PURE__*/ make({
  id: 'team',
  name: 'Team',
  category: 'people',
  tags: ['group', 'people', 'crew', 'members', 'community'],
  layers: [
    { part: 'left', shape: circle(5, 10.2, 2.3) + TEAM_SIDE_BODY, glint: glintC(5, 10.2, 2.3) },
    { part: 'right', shape: circle(19, 10.2, 2.3) + mirror(TEAM_SIDE_BODY), glint: glintC(19, 10.2, 2.3) },
    { part: 'center', shape: circle(12, 8, 3.3) + TEAM_CENTER_BODY, glint: glintC(12, 8, 3.3) },
  ],
  pivots: { left: [4.8, 18.4], right: [19.2, 18.4], center: [12, 20.6] },
  motion: [
    M.stretchY('center', -0.14, { stiffness: 260, damping: 9, hit: H.start }),
    M.swing('left', 12, { stiffness: 170, damping: 7, delay: 0.06, hit: H.ends(1, 0.3) }),
    M.swing('right', -12, { stiffness: 170, damping: 7, delay: 0.11, hit: H.ends(1, 0.3) }),
  ],
  sound: { material: 'pop', pitch: 700, gain: 0.75 },
})

/* ---------- handshake ---------- */
/** Two forearms rising from the bottom corners into one clasp, curled fingers hanging below it. */
const CLASP_PTS = [
  [3.6, 14.2], [8.4, 9.4], [10, 6.4], [14, 6.4], [15.6, 9.4], [20.4, 14.2], [18.2, 16.4], [14.8, 13],
  [14.8, 14.4], [14, 15.5], [13.2, 14.5], [12.4, 15.6], [11.6, 14.5], [10.8, 15.5], [10, 14.4], [9.2, 13], [5.8, 16.4],
]
/** A cuff across the end of an arm (a, b: the corners of the arm's end), set a little outside it. */
const cuff = ([ax, ay], [bx, by]) => {
  const l = Math.hypot(bx - ax, by - ay)
  const [ux, uy] = [(bx - ax) / l, (by - ay) / l]
  let [px, py] = [-uy, ux]
  const [mx, my] = [(ax + bx) / 2, (ay + by) / 2]
  if ((mx - 12) * px + (my - 10) * py < 0) [px, py] = [-px, -py]
  const [cx, cy] = [mx + px * 1.7, my + py * 1.7]
  return capsule(cx - ux * 1.8, cy - uy * 1.8, cx + ux * 1.8, cy + uy * 1.8, 1.1)
}

export const handshake = /*#__PURE__*/ make({
  id: 'handshake',
  name: 'Handshake',
  category: 'people',
  tags: ['deal', 'agreement', 'partner', 'welcome', 'trust'],
  root: 'shake',
  layers: [
    { shape: cuff(CLASP_PTS[0], CLASP_PTS[16]) + cuff(CLASP_PTS[5], CLASP_PTS[6]), accent: true },
    {
      part: 'hands',
      shape: roundedPolygon(CLASP_PTS, 0.9),
      marks: 'M10.4 9.6C11.4 8.9 12.6 8.9 13.6 9.6',
      mw: 1.3,
      glint: 'M5.4 13.4L7.8 11',
    },
  ],
  pivots: { shake: [12, 11.4] },
  motion: [
    M.hop('shake', -2.2, { stiffness: 280, damping: 4, hit: H.ends(3, 0.3) }),
    M.swing('shake', 4, { stiffness: 280, damping: 5 }),
  ],
  sound: { material: 'thud', pitch: 560, gain: 0.8 },
})

/* ---------- waving hand ---------- */
const OPEN_HAND =
  'M9.2 21.2C7.4 21.2 6.2 20.3 5.4 18.8L3.3 14.6C2.9 13.7 3.3 12.6 4.2 12.3C5 12 5.8 12.4 6.2 13.2L7.2 15V6.6' +
  'C7.2 5.9 7.8 5.3 8.45 5.3C9.1 5.3 9.7 5.9 9.7 6.6V4.9C9.7 4.2 10.3 3.6 10.95 3.6C11.6 3.6 12.2 4.2 12.2 4.9V5.7' +
  'C12.2 5 12.8 4.4 13.45 4.4C14.1 4.4 14.7 5 14.7 5.7V7.8C14.7 7.1 15.2 6.6 15.85 6.6C16.5 6.6 17 7.1 17 7.8V15.4' +
  'C17 18.6 15.4 21.2 12.6 21.2Z'

export const handWave = /*#__PURE__*/ make({
  id: 'handWave',
  name: 'Wave',
  category: 'people',
  tags: ['hello', 'hi', 'bye', 'greeting', 'welcome'],
  root: 'hand',
  layers: [
    { part: 'swish', lines: 'M19.4 4C20.6 4.7 21.4 5.8 21.6 7.2M2.4 8C2.4 6.6 3 5.4 4 4.6', w: 1.6, hidden: true },
    {
      part: 'palm',
      shape: scaleAbs(OPEN_HAND, 1, 12, 12, 0.9, 0),
      marks: 'M10.6 6.6V10.4M13.1 5.7V10M15.6 7.8V10.4',
      mw: 1.1,
      glint: 'M9.35 11V7.4',
    },
  ],
  pivots: { hand: [11.9, 21], swish: [12, 6] },
  motion: [
    M.swing('hand', 18, { stiffness: 110, damping: 4, hit: H.ends(4, 0.3) }),
    M.appear('swish', { delay: 0.05 }),
  ],
  sound: { material: 'air', pitch: 620, gain: 0.75 },
})

/* ---------- thumbs down ---------- */
const flipY = (d) => mapAbs(d, ([x, y]) => [x, 24 - y])
const THUMB_HAND =
  'M7.6 11L10.6 5.2C11 4.4 11.6 3.9 12.4 3.9C13.6 3.9 14.4 4.9 14.2 6.1L13.6 9.6H18.4C19.8 9.6 20.8 10.9 20.5 12.3L19.2 18.6' +
  'C18.9 19.8 17.9 20.6 16.6 20.6H9C8.2 20.6 7.6 20 7.6 19.2Z'

export const thumbsDown = /*#__PURE__*/ make({
  id: 'thumbsDown',
  name: 'Thumbs down',
  category: 'people',
  tags: ['dislike', 'bad', 'no', 'disagree', 'reject'],
  root: 'thumb',
  layers: [
    { shape: roundRect(2.8, 3.4, 3.4, 10.4, 1.1), accent: true },
    { part: 'hand', shape: flipY(THUMB_HAND), marks: flipY('M16.4 13.4H19.1M16 16.9H18.5'), glint: 'M9.2 10.4V7.2' },
  ],
  pivots: { thumb: [5, 3.6] },
  motion: [
    M.swing('thumb', 14, { stiffness: 200, damping: 7, hit: H.start }),
    M.hop('thumb', 1.4, { stiffness: 240, damping: 8 }),
  ],
  sound: { material: 'thud', pitch: 380, gain: 0.8 },
})

/* ---------- faces ---------- */
export const sad = /*#__PURE__*/ make({
  id: 'sad',
  name: 'Sad',
  category: 'people',
  tags: ['unhappy', 'emoji', 'face', 'down', 'mood'],
  layers: [
    {
      part: 'face',
      shape: FACE,
      line: FACE_LINE,
      dots: ellipse(9, 10.8, 1.1, 1.4) + ellipse(15, 10.8, 1.1, 1.4),
      marks: 'M6.8 8C7.8 7.8 8.9 7.2 9.6 6.4M17.2 8C16.2 7.8 15.1 7.2 14.4 6.4M8.8 16.9C9.6 15.5 10.7 14.9 12 14.9C13.3 14.9 14.4 15.5 15.2 16.9',
      mw: 1.6,
      glint: FACE_GLINT,
    },
  ],
  pivots: { face: [12, 21.4] },
  motion: [
    { part: 'face', prop: 'y', kick: 1.8, stiffness: 70, damping: 6, hit: H.start },
    M.stretchY('face', -0.1, { stiffness: 90, damping: 7 }),
    M.swing('face', -6, { stiffness: 60, damping: 5, delay: 0.08 }),
  ],
  sound: { material: 'drip', pitch: 460, gain: 0.75 },
})

export const laugh = /*#__PURE__*/ make({
  id: 'laugh',
  name: 'Laugh',
  category: 'people',
  tags: ['lol', 'happy', 'emoji', 'funny', 'joy'],
  layers: [
    {
      part: 'face',
      shape: FACE,
      line: FACE_LINE,
      dots: 'M7.2 13H16.8C16.8 16 14.7 18.4 12 18.4C9.3 18.4 7.2 16 7.2 13Z',
      marks: 'M7.2 10.2C7.8 8.8 9.6 8.8 10.2 10.2M13.8 10.2C14.4 8.8 16.2 8.8 16.8 10.2',
      mw: 1.6,
      glint: FACE_GLINT,
    },
  ],
  pivots: { face: [12, 21.4] },
  motion: [
    { part: 'face', prop: 'rotate', kick: 7, stiffness: 600, damping: 5, hit: H.ends(4, 0.3) },
    M.hop('face', -1.8, { stiffness: 420, damping: 5 }),
  ],
  sound: { material: 'bubble', pitch: 900, gain: 0.7 },
})

export const wink = /*#__PURE__*/ make({
  id: 'wink',
  name: 'Wink',
  category: 'people',
  tags: ['playful', 'emoji', 'face', 'joke', 'flirt'],
  layers: [
    {
      part: 'face',
      shape: FACE,
      line: FACE_LINE,
      dots: ellipse(9, 10, 1.2, 1.5),
      marks: 'M13.4 10C14.2 11 15.8 11 16.6 10M8.2 14.4C9.6 16.4 13.4 17 15.8 14.2',
      mw: 1.6,
      glint: 'M5.6 10.4C6 8.4 7.2 6.8 8.8 5.9',
    },
  ],
  pivots: { face: [12, 21.4] },
  motion: [
    M.swing('face', 12, { stiffness: 160, damping: 6, hit: H.ends(1, 0.3) }),
    M.pop('face', 0.08, { stiffness: 300, damping: 9 }),
  ],
  sound: { material: 'click', pitch: 1000, gain: 0.7 },
})

export const angry = /*#__PURE__*/ make({
  id: 'angry',
  name: 'Angry',
  category: 'people',
  tags: ['mad', 'upset', 'emoji', 'face', 'grumpy'],
  layers: [
    {
      part: 'face',
      shape: FACE,
      line: FACE_LINE,
      dots: ellipse(9, 11.4, 1.1, 1.3) + ellipse(15, 11.4, 1.1, 1.3),
      marks: 'M6.6 7.8L10.2 9.4M17.4 7.8L13.8 9.4M8.6 16.8L10.3 15.7L12 16.8L13.7 15.7L15.4 16.8',
      mw: 1.6,
      glint: FACE_GLINT,
    },
  ],
  pivots: { face: [12, 21.4] },
  motion: [
    { part: 'face', prop: 'rotate', kick: 5, stiffness: 800, damping: 6, hit: H.ends(4, 0.3) },
    M.stretchY('face', -0.08, { stiffness: 300, damping: 8 }),
  ],
  sound: { material: 'thud', pitch: 320, gain: 0.85 },
})

export const surprised = /*#__PURE__*/ make({
  id: 'surprised',
  name: 'Surprised',
  category: 'people',
  tags: ['wow', 'shock', 'emoji', 'face', 'omg'],
  layers: [
    {
      part: 'face',
      shape: FACE,
      line: FACE_LINE,
      dots: circle(9, 10, 1.5) + circle(15, 10, 1.5) + ellipse(12, 15.8, 2.1, 2.5),
      marks: 'M7.4 6.8C8.2 6 9.6 5.8 10.6 6.4M13.4 6.4C14.4 5.8 15.8 6 16.6 6.8',
      mw: 1.5,
      glint: FACE_GLINT,
    },
  ],
  pivots: { face: [12, 21.4] },
  motion: [
    M.hop('face', -3, { stiffness: 300, damping: 9, hit: H.start }),
    M.stretchY('face', 0.16, { stiffness: 340, damping: 8 }),
  ],
  sound: { material: 'pop', pitch: 1150, gain: 0.7 },
})

/* ---------- heart with a pulse ---------- */
const PULSE_HEART =
  'M12 20.4C11.6 20.4 11.2 20.2 10.8 20C7 17.6 3 14.2 3 9.4C3 6.4 5.2 4 8.1 4C9.7 4 11.1 4.8 12 6.1C12.9 4.8 14.3 4 15.9 4' +
  'C18.8 4 21 6.4 21 9.4C21 14.2 17 17.6 13.2 20C12.8 20.2 12.4 20.4 12 20.4Z'

export const heartPulse = /*#__PURE__*/ make({
  id: 'heartPulse',
  name: 'Heart pulse',
  category: 'people',
  tags: ['health', 'heartbeat', 'vitals', 'medical', 'fitness'],
  layers: [
    {
      part: 'heart',
      shape: PULSE_HEART,
      line: scaleAbs(PULSE_HEART, 0.93, 12, 12),
      marks: 'M3.8 12H8L9.6 9L12 14.6L14 10.4L15.2 12H20.2',
      mw: 1.6,
      glint: 'M5.2 9C5.4 7.4 6.4 6.4 7.8 6.1',
    },
  ],
  pivots: { heart: [12, 12] },
  motion: [
    M.pop('heart', 0.18, { stiffness: 420, damping: 12, hit: H.start }),
    M.pop('heart', 0.12, { stiffness: 420, damping: 12, delay: 0.24, hit: H.at({ pitch: 0.9, gain: 0.7 }) }),
  ],
  sound: { material: 'thud', pitch: 380, gain: 0.9 },
})

/* ---------- sparkles ---------- */
export const sparkles = /*#__PURE__*/ make({
  id: 'sparkles',
  name: 'Sparkles',
  category: 'people',
  tags: ['magic', 'ai', 'new', 'shine', 'special'],
  layers: [
    { part: 'tiny', shape: fatSparkle(4.8, 4.8, 2.3), accent: true },
    { part: 'small', shape: fatSparkle(17.4, 6.4, 3.9), glint: 'M16.4 6L17 4.6' },
    { part: 'big', shape: fatSparkle(9.6, 13.8, 7.2), glint: 'M7.6 12.8L8.8 10.4' },
  ],
  pivots: { big: [9.6, 13.8], small: [17.4, 6.4], tiny: [4.8, 4.8] },
  motion: [
    M.spin('big', -45, { stiffness: 70, damping: 9 }),
    M.pop('big', -0.3, { stiffness: 260, damping: 9, hit: H.start }),
    M.pop('small', -0.7, { stiffness: 240, damping: 8, delay: 0.1, hit: H.at({ pitch: 1.3, gain: 0.6 }) }),
    M.pop('tiny', -0.8, { stiffness: 240, damping: 8, delay: 0.18, hit: H.at({ pitch: 1.6, gain: 0.5 }) }),
  ],
  sound: { material: 'chime', pitch: 1300, gain: 0.55 },
})

/* ---------- party popper ---------- */
export const party = /*#__PURE__*/ make({
  id: 'party',
  name: 'Party',
  category: 'people',
  tags: ['celebrate', 'popper', 'congrats', 'event', 'fun'],
  root: 'popper',
  layers: [
    { part: 'rays', lines: 'M9.8 7.2L9 4.4M13 10.6L16.4 7.4M16.2 12.4L19.4 11', w: 1.8 },
    { part: 'bits', shape: circle(13.4, 4.4, 1.1) + circle(20.4, 6.6, 1.1) + circle(5.2, 5.4, 1), accent: true },
    {
      part: 'pop',
      shape: sparkle(17.6, 3.2, 1.9) + sparkle(21, 13.6, 1.3) + sparkle(9.4, 1.6, 1.1),
      line: twinkle(17.6, 3.2, 1.2) + twinkle(21, 13.6, 0.8) + twinkle(9.4, 1.6, 0.5),
      accent: true,
      hidden: true,
    },
    { part: 'cone', shape: roundedPolygon([[2.8, 21.2], [7.4, 9.4], [14.6, 16.6]], 1.1), marks: 'M5.9 14.5L9.5 18.1', mw: 1.4, glint: 'M7.2 12.2L8.4 11' },
  ],
  pivots: { popper: [3, 21], rays: [11, 13], bits: [11, 13], pop: [11, 13], cone: [3, 21] },
  motion: [
    M.swing('popper', -8, { stiffness: 200, damping: 7 }),
    M.pop('rays', -0.7, { stiffness: 240, damping: 9, hit: H.start }),
    M.pop('bits', -0.8, { stiffness: 200, damping: 9, delay: 0.03 }),
    M.flash('pop', { delay: 0.08 }),
    M.pop('pop', -0.6, { stiffness: 220, delay: 0.08, hit: H.at({ pitch: 1.4, gain: 0.55 }) }),
  ],
  sound: { material: 'pop', pitch: 900, gain: 0.85 },
})

/* ---------- confetti ---------- */
export const confetti = /*#__PURE__*/ make({
  id: 'confetti',
  name: 'Confetti',
  category: 'people',
  tags: ['celebrate', 'party', 'congrats', 'win', 'festive'],
  layers: [
    { part: 'c1', shape: rotRect(5.8, 5.4, 4.4, 2.3, -32, 0.6) + circle(17.2, 4.4, 1.6), lines: 'M10.6 2.6C11.8 3.4 10.4 4.8 11.6 5.8', w: 1.6 },
    {
      part: 'c2',
      shape: roundedPolygon([[10, 13.6], [12.2, 8.8], [14.8, 13]], 0.6) + rotRect(19.6, 10.4, 3.8, 2.1, 38, 0.6),
      lines: 'M2.6 11.2C3.4 10.2 4.4 11.6 5.4 10.6',
      w: 1.6,
    },
    { part: 'c3', shape: circle(4.8, 18.4, 1.6) + rotRect(10.6, 18.2, 4, 2.1, 24, 0.6), lines: 'M14.4 16.4C15.2 15.4 16.2 16.6 17 15.6', w: 1.6 },
  ],
  pivots: { c1: [10, 4.6], c2: [12, 11.4], c3: [9, 18] },
  motion: [
    M.fromY('c1', -5, { stiffness: 120, damping: 10, hit: H.land(1, 0.3) }),
    M.swing('c1', 16, { stiffness: 120, damping: 5 }),
    M.fromY('c2', -6, { stiffness: 110, damping: 10, delay: 0.08, hit: H.land(1, 0.3) }),
    M.swing('c2', -18, { stiffness: 110, damping: 5, delay: 0.08 }),
    M.fromY('c3', -7, { stiffness: 100, damping: 10, delay: 0.15, hit: H.land(1, 0.3) }),
    M.swing('c3', 14, { stiffness: 100, damping: 5, delay: 0.15 }),
  ],
  sound: { material: 'paper', pitch: 1100, gain: 0.6 },
})

/* ---------- baby ---------- */
export const baby = /*#__PURE__*/ make({
  id: 'baby',
  name: 'Baby',
  category: 'people',
  tags: ['child', 'kid', 'infant', 'family', 'newborn'],
  root: 'baby',
  layers: [
    {
      part: 'head',
      shape: circle(12, 12, 9.2),
      line: circle(12, 12, 8.4),
      dots: ellipse(8.8, 12, 1, 1.25) + ellipse(15.2, 12, 1, 1.25),
      marks: 'M10.6 6.4C10.4 5.2 11.2 4.4 12.2 4.4C13.2 4.4 13.8 5.2 13.6 6C13.4 6.8 12.4 6.9 12 6.3M10.2 15.8C11.2 16.7 12.8 16.7 13.8 15.8',
      mw: 1.4,
      glint: 'M5.2 11.2C5.4 9.4 6.2 7.8 7.6 6.6',
    },
  ],
  pivots: { baby: [12, 21.2] },
  motion: [
    M.swing('baby', 9, { stiffness: 90, damping: 5, hit: H.ends(2, 0.3) }),
    M.hop('baby', -1.4, { stiffness: 160, damping: 7 }),
  ],
  sound: { material: 'bubble', pitch: 1000, gain: 0.7 },
})

/* ---------- person ---------- */
const PERSON_BODY =
  'M9.4 8.4H14.6C15.9 8.4 17 9.5 17 10.8V14.6C17 15.2 16.6 15.6 16 15.6H15.2V20.2C15.2 20.9 14.7 21.4 14 21.4H10C9.3 21.4 8.8 20.9 8.8 20.2V15.6H8' +
  'C7.4 15.6 7 15.2 7 14.6V10.8C7 9.5 8.1 8.4 9.4 8.4Z'

export const person = /*#__PURE__*/ make({
  id: 'person',
  name: 'Person',
  category: 'people',
  tags: ['human', 'body', 'standing', 'figure', 'guest'],
  root: 'person',
  layers: [
    { part: 'body', shape: PERSON_BODY, marks: 'M9 11.4V15.2M15 11.4V15.2M12 16.6V21.6', mw: 1.1, glint: 'M8.2 13.6V11.2' },
    { part: 'head', shape: circle(12, 4.6, 2.6), glint: glintC(12, 4.6, 2.6) },
  ],
  pivots: { person: [12, 21.4], head: [12, 7.2] },
  motion: [
    M.hop('person', -2.6, { stiffness: 200, damping: 9, hit: H.land(1, 0.3) }),
    M.stretchY('person', 0.1, { stiffness: 280, damping: 9 }),
    M.swing('head', 14, { stiffness: 160, damping: 6, delay: 0.05 }),
  ],
  sound: { material: 'pop', pitch: 560, gain: 0.75 },
})

/* ---------- walking ---------- */
export const walk = /*#__PURE__*/ make({
  id: 'walk',
  name: 'Walk',
  category: 'people',
  tags: ['walking', 'pedestrian', 'steps', 'move', 'stroll'],
  root: 'walker',
  layers: [
    { part: 'armB', lines: 'M12.2 9.6L9.8 11.8L8.6 14', w: 2 },
    { part: 'legB', lines: 'M11.4 13.6L9.8 17.2L7.4 20.2', w: 2.2 },
    { part: 'legF', lines: 'M11.8 13.6L13.8 17L14.2 20.8', w: 2.2 },
    { part: 'torso', shape: capsule(12.9, 8.6, 11.7, 13.2, 1.9), glint: 'M11.6 11.6L12 10' },
    { part: 'armF', lines: 'M12.6 9.6L14.6 12.2L16.6 12.6', w: 2 },
    { part: 'head', shape: circle(13.6, 4.2, 2.3), glint: glintC(13.6, 4.2, 2.3) },
  ],
  pivots: { walker: [12, 21], legB: [11.6, 13.4], legF: [11.6, 13.4], armB: [12.6, 9.4], armF: [12.6, 9.4] },
  motion: [
    M.hop('walker', -1.1, { stiffness: 300, damping: 5, hit: H.ends(3, 0.3) }),
    M.swing('legF', -12, { stiffness: 140, damping: 5 }),
    M.swing('legB', 12, { stiffness: 140, damping: 5 }),
    M.swing('armF', 14, { stiffness: 140, damping: 5 }),
    M.swing('armB', -14, { stiffness: 140, damping: 5 }),
  ],
  sound: { material: 'wood', pitch: 520, gain: 0.7 },
})

/* ---------- running ---------- */
export const run = /*#__PURE__*/ make({
  id: 'run',
  name: 'Run',
  category: 'people',
  tags: ['running', 'sport', 'fast', 'exercise', 'hurry'],
  root: 'runner',
  layers: [
    { part: 'speed', lines: 'M2.4 8.6H5.6M1.8 12H4.2', w: 1.6, hidden: true },
    { part: 'armB', lines: 'M13 9.4L10.2 9.8L8.6 12.2', w: 2 },
    { part: 'legB', lines: 'M11.4 13.4L9.4 16.8L5.8 17.8', w: 2.2 },
    { part: 'legF', lines: 'M11.8 13.2L15.2 15.2L14.2 20', w: 2.2 },
    { part: 'torso', shape: capsule(14.2, 8.4, 11.6, 13, 1.9), glint: 'M12.2 11.4L12.8 10' },
    { part: 'armF', lines: 'M13.8 9.2L16.2 11.6L18.6 10.4', w: 2 },
    { part: 'head', shape: circle(15.8, 4.2, 2.3), glint: glintC(15.8, 4.2, 2.3) },
  ],
  pivots: { runner: [12, 20], legB: [11.6, 13.2], legF: [11.6, 13.2], armB: [13.4, 9.2], armF: [13.4, 9.2], speed: [5, 10] },
  motion: [
    M.hop('runner', -1.8, { stiffness: 360, damping: 5, hit: H.ends(4, 0.3) }),
    M.swing('runner', 6, { stiffness: 160, damping: 7 }),
    M.swing('legF', -18, { stiffness: 220, damping: 5 }),
    M.swing('legB', 18, { stiffness: 220, damping: 5 }),
    M.swing('armF', 16, { stiffness: 220, damping: 5 }),
    M.swing('armB', -16, { stiffness: 220, damping: 5 }),
    M.flash('speed'),
    M.fromX('speed', 3, { stiffness: 120, damping: 10 }),
  ],
  sound: { material: 'wood', pitch: 700, gain: 0.7 },
})

/* ---------- wheelchair ---------- */
export const wheelchair = /*#__PURE__*/ make({
  id: 'wheelchair',
  name: 'Wheelchair',
  category: 'people',
  tags: ['accessible', 'disability', 'mobility', 'access', 'a11y'],
  root: 'chair',
  layers: [
    { part: 'wheel', lines: 'M12.06 11.25A5.2 5.2 0 1 1 6.86 11.25', w: 2 },
    { lines: 'M9.8 7.8V13H15.2L17.2 18.2H19.4M9.8 10H13.6', w: 2 },
    { part: 'head', shape: circle(9.8, 4.2, 2.2), glint: glintC(9.8, 4.2, 2.2) },
  ],
  pivots: { chair: [9.46, 20.6], wheel: [9.46, 15.75], head: [9.8, 6.4] },
  motion: [
    M.fromX('chair', -4, { stiffness: 110, damping: 11, hit: H.land(1, 0.3) }),
    M.spin('wheel', -160, { stiffness: 60, damping: 11 }),
    M.swing('head', 10, { stiffness: 160, damping: 6, delay: 0.1 }),
  ],
  sound: { material: 'ratchet', pitch: 800, gain: 0.65 },
})

/* ---------- accessibility ---------- */
export const accessibility = /*#__PURE__*/ make({
  id: 'accessibility',
  name: 'Accessibility',
  category: 'people',
  tags: ['a11y', 'access', 'inclusive', 'universal', 'help'],
  layers: [
    {
      part: 'disc',
      shape: circle(12, 12, 9.4),
      line: circle(12, 12, 8.6),
      dots: circle(12, 6.9, 1.7),
      marks: 'M7.2 9.8L12 10.8L16.8 9.8M12 10.8V14M12 14L9.8 17.8M12 14L14.2 17.8',
      mw: 1.7,
      glint: 'M5 13.6C4.9 12.2 5.2 10.8 5.8 9.6',
    },
  ],
  pivots: { disc: [12, 12] },
  motion: [
    M.pop('disc', -0.18, { stiffness: 300, damping: 9, hit: H.start }),
    M.swing('disc', -16, { stiffness: 150, damping: 6 }),
  ],
  sound: { material: 'chime', pitch: 1000, gain: 0.6 },
})

/* ---------- brain ---------- */
const BRAIN_L =
  'M11.3 4.4C10.6 3.6 9.6 3.2 8.6 3.5C7.4 3.9 6.6 4.9 6.4 6.1C5 6.4 3.8 7.6 3.6 9C3.4 10.2 3.8 11.2 4.4 12C3.6 12.8 3.2 13.8 3.4 15' +
  'C3.6 16.4 4.6 17.4 5.8 17.8C6 19.2 7.2 20.4 8.6 20.6C9.7 20.8 10.7 20.4 11.3 19.7Z'

export const brain = /*#__PURE__*/ make({
  id: 'brain',
  name: 'Brain',
  category: 'people',
  tags: ['mind', 'think', 'ai', 'smart', 'idea'],
  layers: [
    { part: 'left', shape: BRAIN_L, marks: 'M7.4 8.2C8.6 8.4 9.4 9.4 9.2 10.6M5.8 13.6C7 13.2 8.4 13.6 9 14.8', mw: 1.4, glint: 'M5.4 9.4C5.6 8.6 6.2 8 7 7.8' },
    { part: 'right', shape: mirror(BRAIN_L), marks: mirror('M7.4 8.2C8.6 8.4 9.4 9.4 9.2 10.6M5.8 13.6C7 13.2 8.4 13.6 9 14.8'), mw: 1.4, glint: 'M13.6 5.6C14.2 5 15 4.8 15.8 5' },
  ],
  pivots: { left: [11.3, 19.6], right: [12.7, 19.6] },
  motion: [
    M.swing('left', -6, { stiffness: 220, damping: 5, hit: H.ends(2, 0.3) }),
    M.swing('right', 6, { stiffness: 220, damping: 5, delay: 0.06 }),
    M.stretchY('left', 0.08, { stiffness: 260, damping: 7 }),
    M.stretchY('right', 0.08, { stiffness: 260, damping: 7, delay: 0.06 }),
  ],
  sound: { material: 'bubble', pitch: 480, gain: 0.75 },
})

/* ---------- pointing hand ---------- */
const POINT_HAND =
  'M9.9 2.8C10.6 2.8 11.2 3.4 11.2 4.1V10.2C11.4 9.6 12 9.2 12.6 9.2C13.3 9.2 13.9 9.8 13.9 10.5V11C14.1 10.4 14.7 10 15.3 10' +
  'C16 10 16.6 10.6 16.6 11.3V11.8C16.8 11.2 17.4 10.8 18 10.8C18.7 10.8 19.2 11.4 19.2 12.1V16.2C19.2 19 17 21.2 14.2 21.2H11.8' +
  'C9.8 21.2 8.4 20.4 7.4 18.8L4.8 14.6C4.4 13.9 4.6 13 5.3 12.6C6 12.2 6.9 12.4 7.3 13.1L8.6 15V4.1C8.6 3.4 9.2 2.8 9.9 2.8Z'

export const hand = /*#__PURE__*/ make({
  id: 'hand',
  name: 'Hand',
  category: 'people',
  tags: ['pointer', 'tap', 'click', 'touch', 'select'],
  root: 'pointer',
  layers: [
    { part: 'tap', lines: 'M6.6 4.4L4.8 3.4M13.2 4.4L15 3.4', w: 1.6, hidden: true },
    { part: 'hand', shape: POINT_HAND, marks: 'M13.9 11V13.4M16.6 11.8V13.6', mw: 1.2, glint: 'M9.9 9.6V5' },
  ],
  pivots: { pointer: [12, 21], tap: [9.9, 3.6] },
  motion: [
    M.hop('pointer', 1.8, { stiffness: 320, damping: 9, hit: H.start }),
    M.stretchY('pointer', -0.06, { stiffness: 300, damping: 9 }),
    M.flash('tap', { delay: 0.05 }),
    M.pop('tap', -0.5, { delay: 0.05, stiffness: 240 }),
  ],
  sound: { material: 'click', pitch: 820, gain: 0.75 },
})

/* ---------- fingerprint ---------- */
export const fingerprint = /*#__PURE__*/ make({
  id: 'fingerprint',
  name: 'Fingerprint',
  category: 'people',
  tags: ['biometric', 'identity', 'touch id', 'security', 'unlock'],
  layers: [
    {
      part: 'print',
      lines:
        'M4.4 15.6C4.2 14.4 4.1 13.2 4.1 12C4.1 7.6 7.6 4 12 4C14.4 4 16.6 5.1 18 6.8M19.4 9.6C19.7 10.6 19.9 11.7 19.9 12.8V13.8' +
        'M7.6 18.6C7.2 17.2 7 15.7 7 14.2V12C7 9.2 9.2 7 12 7C14.8 7 17 9.2 17 12V14.4C17 15.6 16.9 16.8 16.6 17.8' +
        'M10 14.2V12C10 10.9 10.9 10 12 10C13.1 10 14 10.9 14 12V14.6C14 16.4 14.4 18.2 15.2 19.8M12 12.6V14.6C12 16.8 12.6 18.8 13.6 20.6M10.1 16.6C10.4 18.2 11 19.6 11.8 20.8',
      w: 1.6,
    },
    { part: 'beam', lines: 'M2.6 20.2H21.4', w: 1.6, hidden: true },
  ],
  pivots: { print: [12, 12] },
  motion: [
    M.pop('print', -0.08, { stiffness: 300, damping: 9, hit: H.start }),
    M.appear('beam'),
    { part: 'beam', prop: 'y', from: -17, stiffness: 26, damping: 9, hit: H.land(1, 0.3) },
  ],
  sound: { material: 'blip', pitch: 1400, gain: 0.55 },
})

/* ---------- qr code ---------- */
const finder = (x, y) => ({ shape: roundRect(x, y, 7.4, 7.4, 2), marks: roundRect(x + 2.1, y + 2.1, 3.2, 3.2, 0.9), mw: 1.2 })
const QR_MOD_AT = [[13.8, 13.8], [18.8, 13.8], [16.3, 16.3], [13.8, 18.8], [18.8, 18.8], [10.6, 10.6]]
const QR_MODS = QR_MOD_AT.map(([x, y]) => roundRect(x, y, 2.4, 2.4, 0.6)).join('')
/** Outline style: tiny squares, so the stroke grows them back to module size. */
const QR_MODS_LINE = QR_MOD_AT.map(([x, y]) => roundRect(x + 0.9, y + 0.9, 0.6, 0.6, 0.2)).join('')

export const qrCode = /*#__PURE__*/ make({
  id: 'qrCode',
  name: 'QR code',
  category: 'communication',
  tags: ['scan', 'code', 'link', 'pay', 'share'],
  layers: [
    { part: 'f1', ...finder(2.8, 2.8), glint: 'M4.6 6.4V5.6C4.6 5 5 4.6 5.6 4.6' },
    { part: 'f2', ...finder(13.8, 2.8), glint: 'M15.6 6.4V5.6C15.6 5 16 4.6 16.6 4.6' },
    { part: 'f3', ...finder(2.8, 13.8), glint: 'M4.6 17.4V16.6C4.6 16 5 15.6 5.6 15.6' },
    { part: 'mods', shape: QR_MODS, line: QR_MODS_LINE, accent: true },
  ],
  pivots: { f1: [6.5, 6.5], f2: [17.5, 6.5], f3: [6.5, 17.5], mods: [16, 16] },
  motion: [
    M.pop('f1', -0.4, { stiffness: 280, damping: 9, hit: H.start }),
    M.pop('f2', -0.4, { stiffness: 280, damping: 9, delay: 0.07, hit: H.at({ pitch: 1.2, gain: 0.6 }) }),
    M.pop('f3', -0.4, { stiffness: 280, damping: 9, delay: 0.14, hit: H.at({ pitch: 1.4, gain: 0.55 }) }),
    M.pop('mods', -0.6, { stiffness: 260, damping: 9, delay: 0.2 }),
  ],
  sound: { material: 'blip', pitch: 1100, gain: 0.6 },
})

/* ---------- barcode ---------- */
const BARS = [[5.2, 1.4], [7.4, 0.8], [9, 1.8], [11.6, 0.8], [13.2, 1.3], [15.3, 0.8], [16.9, 1.7]].map(([x, w]) => roundRect(x, 7.6, w, 8.8, 0.3)).join('')

export const barcode = /*#__PURE__*/ make({
  id: 'barcode',
  name: 'Barcode',
  category: 'communication',
  tags: ['scan', 'product', 'price', 'inventory', 'sku'],
  layers: [
    { part: 'label', shape: roundRect(2.6, 4.6, 18.8, 14.8, 2.8), dots: BARS, glint: 'M4.4 9.6V8C4.4 7.2 4.9 6.6 5.6 6.4' },
    { part: 'laser', lines: 'M1.6 12H22.4', w: 1.4, hidden: true },
  ],
  pivots: { label: [12, 12] },
  motion: [
    M.pop('label', -0.06, { stiffness: 300, damping: 10 }),
    M.flash('laser', { stiffness: 30 }),
    { part: 'laser', prop: 'y', kick: -5, stiffness: 60, damping: 4, hit: H.ends(2, 0.4) },
  ],
  sound: { material: 'blip', pitch: 1500, gain: 0.55 },
})

/* ---------- scan ---------- */
export const scan = /*#__PURE__*/ make({
  id: 'scan',
  name: 'Scan',
  category: 'communication',
  tags: ['scanner', 'camera', 'capture', 'focus', 'detect'],
  layers: [
    {
      part: 'frame',
      lines:
        'M3.4 8V6.2C3.4 4.7 4.7 3.4 6.2 3.4H8M16 3.4H17.8C19.3 3.4 20.6 4.7 20.6 6.2V8M20.6 16V17.8C20.6 19.3 19.3 20.6 17.8 20.6H16' +
        'M8 20.6H6.2C4.7 20.6 3.4 19.3 3.4 17.8V16',
      w: 2,
    },
    { part: 'beam', shape: capsule(6.4, 12, 17.6, 12, 1.3), glint: 'M7.8 11.5H10.6' },
  ],
  pivots: { frame: [12, 12], beam: [12, 12] },
  motion: [
    M.pop('frame', -0.12, { stiffness: 300, damping: 9 }),
    { part: 'beam', prop: 'y', kick: -6, stiffness: 40, damping: 3, hit: H.ends(3, 0.3) },
  ],
  sound: { material: 'blip', pitch: 1200, gain: 0.55 },
})

/* ---------- ticket ---------- */
const TICKET_MAIN = 'M5 6H14.6V18H5C3.7 18 2.6 16.9 2.6 15.6V13.8A1.8 1.8 0 0 0 2.6 10.2V8.4C2.6 7.1 3.7 6 5 6Z'
const TICKET_STUB = 'M16 6H19C20.3 6 21.4 7.1 21.4 8.4V10.2A1.8 1.8 0 0 0 21.4 13.8V15.6C21.4 16.9 20.3 18 19 18H16Z'

export const ticket = /*#__PURE__*/ make({
  id: 'ticket',
  name: 'Ticket',
  category: 'communication',
  tags: ['event', 'pass', 'admission', 'coupon', 'booking'],
  layers: [
    { part: 'main', shape: TICKET_MAIN, marks: 'M6.4 10.4H11.4M6.4 13.6H9.6', mw: 1.6, glint: 'M4.4 9.4V8.6C4.4 8 4.8 7.7 5.3 7.6' },
    { part: 'stub', shape: TICKET_STUB, dots: roundedPolygon(starPoints(18.4, 12.2, 1.9, 0.85), 0.2), glint: 'M17.4 7.7H18.8' },
  ],
  pivots: { main: [8.6, 18], stub: [16, 18] },
  motion: [
    M.swing('stub', 18, { stiffness: 120, damping: 6, hit: H.start }),
    M.hop('stub', 1.4, { stiffness: 200, damping: 8 }),
    M.swing('main', -4, { stiffness: 180, damping: 7, delay: 0.04 }),
  ],
  sound: { material: 'paper', pitch: 1000, gain: 0.8 },
})

/* ---------- awareness ribbon ---------- */
const bez = ([x0, y0], [x1, y1], [x2, y2], [x3, y3], t) => {
  const u = 1 - t
  return [u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3]
}
/** A band of half-width hw along a sampled centre line. */
const band = (pts, hw) => {
  const L = []
  const R = []
  pts.forEach(([x, y], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)]
    const [bx, by] = pts[Math.min(pts.length - 1, i + 1)]
    const l = Math.hypot(bx - ax, by - ay)
    const [nx, ny] = [(-(by - ay) / l) * hw, ((bx - ax) / l) * hw]
    L.push(`${n(x + nx)} ${n(y + ny)}`)
    R.push(`${n(x - nx)} ${n(y - ny)}`)
  })
  return `M${L.join('L')}L${R.reverse().join('L')}Z`
}
const RIB_X = [12, 13.4]
const RIB_FRONT = (() => {
  const pts = []
  for (let i = 0; i < 5; i++) pts.push([7.2 + ((RIB_X[0] - 7.2) * i) / 5, 20.8 + ((RIB_X[1] - 20.8) * i) / 5])
  for (let i = 0; i <= 16; i++) pts.push(bez(RIB_X, [15.8, 8.6], [16, 3.2], [12, 3.2], i / 16))
  for (let i = 1; i <= 16; i++) {
    const p = bez([12, 3.2], [8, 3.2], [8.2, 8.6], RIB_X, i / 16)
    if (Math.hypot(p[0] - RIB_X[0], p[1] - RIB_X[1]) < 3.1) break
    pts.push(p)
  }
  return band(pts, 1.5)
})()
const RIB_BACK = band([[13.6, 16], [15.2, 18.4], [16.8, 20.8]], 1.5)

export const ribbon = /*#__PURE__*/ make({
  id: 'ribbon',
  name: 'Ribbon',
  category: 'people',
  tags: ['awareness', 'support', 'cause', 'charity', 'care'],
  root: 'ribbon',
  layers: [
    { part: 'tail', shape: RIB_BACK, accent: true },
    { part: 'loop', shape: RIB_FRONT, glint: 'M9.6 8.6C9.4 7.4 9.6 6.2 10.4 5.4' },
  ],
  pivots: { ribbon: [12, 3.4], tail: [13.6, 16] },
  motion: [
    M.swing('ribbon', 12, { stiffness: 90, damping: 5, hit: H.ends(2, 0.3) }),
    M.swing('tail', -10, { stiffness: 200, damping: 5, delay: 0.05 }),
  ],
  sound: { material: 'pluck', pitch: 640, gain: 0.7 },
})

/* ---------- verified badge ---------- */
export const verified = /*#__PURE__*/ make({
  id: 'verified',
  name: 'Verified',
  category: 'people',
  tags: ['check', 'approved', 'trusted', 'official', 'certified'],
  layers: [
    {
      part: 'seal',
      shape: roundedPolygon(starPoints(12, 12, 9.8, 8.2, 12), 1),
      line: roundedPolygon(starPoints(12, 12, 9, 7.5, 12), 0.9),
      marks: 'M8.2 12.2L10.8 14.8L15.8 9.6',
      mw: 1.8,
      glint: 'M5.4 10.4C5.8 8.8 6.8 7.4 8.2 6.6',
    },
  ],
  pivots: { seal: [12, 12] },
  motion: [
    M.spin('seal', -40, { stiffness: 90, damping: 9 }),
    M.pop('seal', -0.25, { stiffness: 280, damping: 9, hit: H.start }),
  ],
  sound: { material: 'chime', pitch: 1100, gain: 0.6 },
})

/* ---------- voicemail ---------- */
const reel = (cx, cy) => circle(cx, cy - 1.7, 0.75) + circle(n(cx + 1.47), n(cy + 0.85), 0.75) + circle(n(cx - 1.47), n(cy + 0.85), 0.75)

export const voicemail = /*#__PURE__*/ make({
  id: 'voicemail',
  name: 'Voicemail',
  category: 'communication',
  tags: ['message', 'audio', 'call', 'tape', 'record'],
  layers: [
    { lines: 'M6.8 16H17.2', w: 2 },
    { part: 'reelL', shape: circle(6.8, 12, 4.2), dots: reel(6.8, 12), glint: glintC(6.8, 12, 4.2) },
    { part: 'reelR', shape: circle(17.2, 12, 4.2), dots: reel(17.2, 12), glint: glintC(17.2, 12, 4.2) },
  ],
  pivots: { reelL: [6.8, 12], reelR: [17.2, 12] },
  motion: [
    M.spin('reelL', -240, { stiffness: 40, damping: 9, hit: H.start }),
    M.spin('reelR', -240, { stiffness: 40, damping: 9, delay: 0.04 }),
    M.pop('reelR', -0.12, { stiffness: 260, damping: 9, delay: 0.1, hit: H.at({ pitch: 1.25, gain: 0.6 }) }),
  ],
  sound: { material: 'blip', pitch: 640, gain: 0.65 },
})

/* ---------- video call ---------- */
export const videoCall = /*#__PURE__*/ make({
  id: 'videoCall',
  name: 'Video call',
  category: 'communication',
  tags: ['meeting', 'conference', 'facetime', 'webcam', 'call'],
  layers: [
    { part: 'pill', lines: 'M9.8 21H14.2', w: 2.4 },
    {
      part: 'screen',
      shape: roundRect(2.6, 3, 18.8, 15, 3),
      dots: circle(12, 9, 2.6) + 'M7.4 18C7.4 15.2 9.4 13.2 12 13.2C14.6 13.2 16.6 15.2 16.6 18Z',
      glint: 'M4.6 10.6V7.4C4.6 6.2 5.2 5.4 6.2 5.1',
    },
  ],
  pivots: { screen: [12, 18], pill: [12, 21] },
  motion: [
    M.pop('screen', -0.12, { stiffness: 280, damping: 9, hit: H.start }),
    M.swing('screen', 5, { stiffness: 150, damping: 6 }),
    M.pop('pill', -0.6, { stiffness: 300, damping: 7, delay: 0.1, hit: H.at({ pitch: 1.3, gain: 0.55 }) }),
  ],
  sound: { material: 'chime', pitch: 760, gain: 0.6 },
})

/* ---------- translate ---------- */
const TR_FRONT = roundRect(2.6, 9.8, 10.8, 10.8, 2.6)
/** The back card, traced around the front one with a small gap. */
const TR_BACK =
  'M12.2 3.4H18.8A2.6 2.6 0 0 1 21.4 6V11.6A2.6 2.6 0 0 1 18.8 14.2H15.6C15 14.2 14.6 13.8 14.6 13.2V12.4' +
  'A3.8 3.8 0 0 0 10.8 8.6H10.6C10 8.6 9.6 8.2 9.6 7.6V6A2.6 2.6 0 0 1 12.2 3.4Z'

export const translate = /*#__PURE__*/ make({
  id: 'translate',
  name: 'Translate',
  category: 'communication',
  tags: ['language', 'i18n', 'localize', 'international', 'words'],
  layers: [
    {
      part: 'back',
      shape: TR_BACK,
      line: 'M10.5 7.4V6C10.5 5 11.3 4.3 12.2 4.3H18.8C19.8 4.3 20.5 5 20.5 6V11.6C20.5 12.5 19.8 13.3 18.8 13.3H16.4',
      marks: 'M15.6 6.4H19.6M17.6 5.2V6.4M15.8 11.2C17.4 10.4 18.6 8.8 19 6.6M16.2 8C16.8 9.4 17.8 10.6 19.4 11.2',
      mw: 1.3,
      glint: 'M11.6 5.3H13.6',
    },
    { part: 'front', shape: TR_FRONT, marks: 'M5.4 18.2L8 12.2L10.6 18.2M6.4 16.2H9.6', mw: 1.6, glint: 'M4.4 14.4V12.4C4.4 11.9 4.7 11.6 5.2 11.6' },
  ],
  pivots: { front: [8, 20.6], back: [16, 14.2] },
  motion: [
    { part: 'front', prop: 'scaleX', from: -0.9, stiffness: 140, damping: 9, hit: H.land(1, 0.3) },
    M.hop('back', -2.2, { stiffness: 200, damping: 8, delay: 0.1, hit: H.land(1, 0.3) }),
  ],
  sound: { material: 'pluck', pitch: 760, gain: 0.7 },
})

export const setG = [
  messageSquare, messages, inbox, archive, at, hash, megaphone, podcast, rss, share, contact, addressBook, idCard, userCircle, team,
  handshake, handWave, thumbsDown, sad, laugh, wink, angry, surprised, heartPulse, sparkles, party, confetti, baby, person, walk,
  run, wheelchair, accessibility, brain, hand, fingerprint, qrCode, barcode, scan, ticket, ribbon, verified, voicemail, videoCall, translate,
]
