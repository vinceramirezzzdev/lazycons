/* Set A: sky and nature. Built with the icon factory (see _make.js). */
import { make, M, H } from './_make.js'
import { circle, roundedPolygon, sparkle, scaleAbs } from './_kit.js'

const n = (v) => +v.toFixed(2)
/** Rotates a point about the centre of the grid. */
const rot = ([x, y], deg, cx = 12, cy = 12) => {
  const a = (deg * Math.PI) / 180
  return [n(cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a)), n(cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a))]
}
const poly = (pts) => 'M' + pts.map(([x, y]) => `${x} ${y}`).join('L')

/* ---------- rocket ---------- */
const ROCKET_BODY = 'M12 2.5C14.6 4.3 15.8 7.2 15.8 10.6V16.2C15.8 16.8 15.4 17.2 14.8 17.2H9.2C8.6 17.2 8.2 16.8 8.2 16.2V10.6C8.2 7.2 9.4 4.3 12 2.5Z'
const ROCKET_FINS =
  'M8.2 11.8L5.5 14.6C5.2 14.9 5 15.4 5 15.8V18.3C5 18.8 5.6 19.1 6 18.7L8.2 16.6Z' +
  'M15.8 11.8L18.5 14.6C18.8 14.9 19 15.4 19 15.8V18.3C19 18.8 18.4 19.1 18 18.7L15.8 16.6Z'
const ROCKET_FLAME = 'M10 18.6H14C14 20 13.2 21.2 12 21.9C10.8 21.2 10 20 10 18.6Z'

export const rocket = /*#__PURE__*/ make({
  id: 'rocket',
  name: 'Rocket',
  category: 'travel',
  tags: ['launch', 'start', 'space', 'boost', 'ship'],
  root: 'rocket',
  layers: [
    { part: 'flame', shape: ROCKET_FLAME, accent: true },
    { part: 'fins', shape: ROCKET_FINS, accent: true },
    { part: 'body', shape: ROCKET_BODY, dots: circle(12, 9.4, 1.9), glint: 'M10 8.2C10.2 6.8 10.8 5.6 11.6 4.7' },
  ],
  pivots: { rocket: [12, 14], flame: [12, 18.6] },
  motion: [
    M.hop('rocket', -4.5, { stiffness: 90, damping: 8, hit: H.start }),
    M.swing('rocket', 5, { stiffness: 120, damping: 8 }),
    { part: 'flame', prop: 'scaleY', kick: 1.2, stiffness: 260, damping: 6 },
    { part: 'flame', prop: 'scaleX', kick: -0.3, stiffness: 300, damping: 8 },
  ],
  sound: { material: 'rocket', pitch: 900, gain: 0.8 },
})

/* ---------- cloud with rain ---------- */
const CLOUD = 'M6.5 17H17.5C20 17 22 15 22 12.5C22 10.1 20.2 8.2 17.9 8C17.3 4.6 14.6 2.5 11.5 2.5C8.6 2.5 6.2 4.4 5.6 7.1C3.5 7.6 2 9.5 2 11.8C2 14.7 4 17 6.5 17Z'
const CLOUD_LINE = scaleAbs(CLOUD, 0.91, 12, 10)

export const cloud = /*#__PURE__*/ make({
  id: 'cloud',
  name: 'Cloud',
  category: 'weather',
  tags: ['weather', 'rain', 'storage', 'sync'],
  layers: [
    { part: 'rain', lines: 'M8 19.6L7.2 21.4M12.4 19.6L11.6 21.4M16.8 19.6L16 21.4', hidden: true },
    { part: 'cloud', shape: CLOUD, line: CLOUD_LINE, glint: 'M6.4 10.4C6.8 8.6 8.2 7.2 10 6.8' },
  ],
  pivots: { cloud: [12, 16], rain: [12, 20] },
  motion: [
    M.pop('cloud', -0.1, { stiffness: 220, damping: 9 }),
    M.nudge('cloud', 2, { stiffness: 70, damping: 7 }),
    M.flash('rain', { delay: 0.08 }),
    M.fromY('rain', -2.5, { delay: 0.08, hit: H.at({ pitch: 1 }) }),
  ],
  sound: { material: 'drip', pitch: 900, gain: 0.7 },
})

/* ---------- sun ---------- */
const SUN_RAYS = Array.from({ length: 8 }, (_, i) => {
  const a = rot([12, 4.6], i * 45)
  const b = rot([12, 2.6], i * 45)
  return `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`
}).join('')

export const sun = /*#__PURE__*/ make({
  id: 'sun',
  name: 'Sun',
  category: 'weather',
  tags: ['weather', 'light', 'day', 'brightness', 'theme'],
  layers: [
    { part: 'rays', lines: SUN_RAYS, w: 2 },
    { part: 'core', shape: circle(12, 12, 4.8), line: circle(12, 12, 4.2), glint: 'M9.3 11.4C9.5 10.3 10.3 9.5 11.4 9.3' },
  ],
  motion: [
    M.spin('rays', -45, { stiffness: 50, damping: 10 }),
    M.pop('rays', -0.25, { stiffness: 200, damping: 10 }),
    M.pop('core', 0.2, { stiffness: 260, damping: 8, hit: H.start }),
  ],
  sound: { material: 'chime', pitch: 880, gain: 0.6 },
})

/* ---------- moon with two stars ---------- */
const MOON = 'M20.5 14.6C19.4 18.3 16 21 12 21C7 21 3 17 3 12C3 8 5.6 4.6 9.3 3.5C8.8 4.6 8.5 5.8 8.5 7C8.5 11.7 12.3 15.5 17 15.5C18.2 15.5 19.4 15.2 20.5 14.6Z'
const MOON_LINE = 'M19.2 16C17.9 18.4 15.2 20.1 12 20.1C7.5 20.1 3.9 16.5 3.9 12C3.9 8.9 5.6 6.2 8.2 4.8C7.8 5.5 7.6 6.2 7.6 7C7.6 12.2 11.8 16.4 17 16.4C17.8 16.4 18.5 16.2 19.2 16Z'

export const moon = /*#__PURE__*/ make({
  id: 'moon',
  name: 'Moon',
  category: 'weather',
  tags: ['night', 'dark mode', 'sleep', 'theme'],
  layers: [
    { part: 'moon', shape: MOON, line: MOON_LINE, glint: 'M5.6 12.6C5.6 10.4 6.4 8.5 7.6 7.2' },
    { part: 'stars', shape: sparkle(16.4, 5.8, 2.6) + sparkle(20.4, 10, 1.5), accent: true, hidden: true },
  ],
  pivots: { moon: [12, 12], stars: [18, 8] },
  motion: [
    M.swing('moon', -14, { stiffness: 80, damping: 6, hit: H.ends(2, 0.3) }),
    M.flash('stars', { delay: 0.1 }),
    M.pop('stars', -0.6, { delay: 0.1, stiffness: 240 }),
  ],
  sound: { material: 'chime', pitch: 660, gain: 0.6 },
})

/* ---------- bolt ---------- */
const BOLT_PTS = [[13.6, 2], [4.6, 13.4], [11, 13.4], [10.2, 22], [19.4, 10.2], [13, 10.2]]
const BOLT = roundedPolygon(BOLT_PTS, 0.9)
const BOLT_LINE = roundedPolygon(BOLT_PTS.map(([x, y]) => [n(12 + (x - 12) * 0.86), n(12 + (y - 12) * 0.86)]), 0.7)

export const bolt = /*#__PURE__*/ make({
  id: 'bolt',
  name: 'Bolt',
  category: 'weather',
  tags: ['flash', 'power', 'energy', 'fast', 'electric'],
  layers: [{ part: 'bolt', shape: BOLT, line: BOLT_LINE, glint: 'M8.6 11.6L12 7.3' }],
  motion: [
    M.pop('bolt', 0.3, { stiffness: 420, damping: 9, hit: H.start }),
    M.nudge('bolt', 1.6, { stiffness: 700, damping: 7 }),
  ],
  sound: { material: 'zap', pitch: 900, gain: 0.7 },
})

/* ---------- water drop ---------- */
const DROP = 'M12 2.6C12 2.6 4.8 10.2 4.8 14.8C4.8 18.8 8 21.6 12 21.6C16 21.6 19.2 18.8 19.2 14.8C19.2 10.2 12 2.6 12 2.6Z'

export const drop = /*#__PURE__*/ make({
  id: 'drop',
  name: 'Drop',
  category: 'weather',
  tags: ['water', 'liquid', 'humidity', 'ink'],
  layers: [
    {
      part: 'drop',
      shape: DROP,
      line: scaleAbs(DROP, 0.88, 12, 13),
      marks: 'M8.4 15C8.6 16.6 9.6 17.8 11 18.2',
      glint: 'M8.6 13.6C8.9 12.3 9.6 11.1 10.4 10.1',
    },
  ],
  pivots: { drop: [12, 21.5] },
  motion: [
    M.fromY('drop', -6, { stiffness: 220, damping: 13 }),
    M.stretchY('drop', 0.25, { stiffness: 300, damping: 8, hit: H.at({ pitch: 1 }) }),
  ],
  sound: { material: 'drip', pitch: 700, gain: 0.8 },
})

/* ---------- flame ---------- */
const FLAME =
  'M12 21.8C8.2 21.8 5.2 19 5.2 15.2C5.2 11.6 7.6 9.5 9.3 7C10.3 5.6 10.8 4 10.8 2.2C14.2 3.9 15.9 6.6 16.2 9.3C16.8 8.7 17.2 7.9 17.4 7C18.4 8.6 18.8 10.4 18.8 12.4V15.2C18.8 19 15.8 21.8 12 21.8Z'
const FLAME_CORE = 'M12 20.2C10.5 20.2 9.3 19.1 9.3 17.6C9.3 15.8 10.8 14.8 11.5 13.1C13.4 14.2 14.7 15.8 14.7 17.6C14.7 19.1 13.5 20.2 12 20.2Z'

export const flame = /*#__PURE__*/ make({
  id: 'flame',
  name: 'Flame',
  category: 'weather',
  tags: ['fire', 'hot', 'trending', 'streak', 'burn'],
  layers: [{ part: 'flame', shape: FLAME, line: scaleAbs(FLAME, 0.9, 12, 13), dots: FLAME_CORE, glint: 'M7.4 14.2C7.6 12.6 8.4 11.4 9.4 10.2' }],
  pivots: { flame: [12, 21.5] },
  motion: [
    { part: 'flame', prop: 'scaleY', kick: 0.22, stiffness: 220, damping: 5, hit: H.start },
    M.swing('flame', 6, { stiffness: 160, damping: 5 }),
  ],
  sound: { material: 'air', pitch: 520, gain: 0.7 },
})

/* ---------- leaf ---------- */
const LEAF = 'M20 3.5C11 3.5 4.5 8 4.5 15C4.5 16.6 4.9 18 5.5 19.2C6.7 19.8 8.1 20.1 9.6 20.1C16.4 20.1 20.5 13.6 20 3.5Z'

export const leaf = /*#__PURE__*/ make({
  id: 'leaf',
  name: 'Leaf',
  category: 'nature',
  tags: ['eco', 'nature', 'plant', 'green', 'organic'],
  layers: [
    {
      part: 'leaf',
      shape: LEAF,
      line: scaleAbs(LEAF, 0.9, 12.5, 11.5),
      marks: 'M6.4 18.2C9.4 14.4 12.4 11.4 16 8.4',
      lines: 'M5.6 19.1L3.4 21.3',
      glint: 'M7.6 12.6C8.4 10.2 10.2 8.2 12.6 7',
    },
  ],
  pivots: { leaf: [4.5, 20.5] },
  motion: [M.swing('leaf', -16, { stiffness: 90, damping: 5, hit: H.ends(2, 0.35) })],
  sound: { material: 'paper', pitch: 900, gain: 0.8 },
})

/* ---------- umbrella ---------- */
const CANOPY =
  'M12 3C6.9 3 2.8 7 2.5 12C2.5 12.6 3 12.9 3.5 12.6C4.3 12.1 5.2 11.9 6.1 12.2C6.6 12.4 7 12.7 7.3 13.1C7.5 13.4 8 13.4 8.2 13.1' +
  'C9 12.1 10.4 11.6 12 11.6C13.6 11.6 15 12.1 15.8 13.1C16 13.4 16.5 13.4 16.7 13.1C17 12.7 17.4 12.4 17.9 12.2C18.8 11.9 19.7 12.1 20.5 12.6' +
  'C21 12.9 21.5 12.6 21.5 12C21.2 7 17.1 3 12 3Z'

export const umbrella = /*#__PURE__*/ make({
  id: 'umbrella',
  name: 'Umbrella',
  category: 'weather',
  tags: ['rain', 'protection', 'insurance', 'cover'],
  root: 'umbrella',
  layers: [
    { lines: 'M12 12V19C12 20.4 12.9 21.3 14.1 21.3C15.3 21.3 16.2 20.4 16.2 19.2' },
    { part: 'canopy', shape: CANOPY, glint: 'M5.4 9.6C6.4 7.4 8.2 5.8 10.4 5.1' },
  ],
  pivots: { umbrella: [12, 20], canopy: [12, 12] },
  motion: [
    M.swing('umbrella', -12, { stiffness: 110, damping: 6 }),
    M.stretchX('canopy', -0.35, { stiffness: 260, damping: 9, hit: H.start }),
  ],
  sound: { material: 'air', pitch: 700, gain: 0.7 },
})

/* ---------- snowflake ---------- */
const FLAKE_ARMS = [0, 60, 120]
  .map((deg) => {
    const a = rot([12, 2.6], deg)
    const b = rot([12, 21.4], deg)
    return `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`
  })
  .join('')
const FLAKE_TIPS = Array.from({ length: 6 }, (_, i) => poly([rot([9.6, 3.9], i * 60), rot([12, 6.2], i * 60), rot([14.4, 3.9], i * 60)])).join('')

export const snowflake = /*#__PURE__*/ make({
  id: 'snowflake',
  name: 'Snowflake',
  category: 'weather',
  tags: ['winter', 'cold', 'freeze', 'snow', 'cool'],
  root: 'flake',
  layers: [
    { lines: FLAKE_ARMS + FLAKE_TIPS, w: 1.8 },
    { part: 'heart', shape: roundedPolygon([0, 60, 120, 180, 240, 300].map((d) => rot([12, 8.6], d)), 0.8), glint: 'M10.2 10.8L11.4 10.1' },
  ],
  motion: [
    M.spin('flake', -60, { stiffness: 45, damping: 10 }),
    M.pop('flake', -0.2, { stiffness: 220, damping: 10 }),
    M.pop('heart', 0.3, { stiffness: 300, damping: 9, delay: 0.05, hit: H.start }),
  ],
  sound: { material: 'chime', pitch: 1500, gain: 0.5 },
})

export const setA = [rocket, cloud, sun, moon, bolt, drop, flame, leaf, umbrella, snowflake]
