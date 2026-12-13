/* Set K: travel, transport, places and sports. Built with the icon factory (see _make.js). */
import { make, M, H } from './_make.js'
import { circle, roundRect, roundedPolygon } from './_kit.js'

const n = (v) => +v.toFixed(2)
/** Rotates a point about (cx, cy). */
const rot = ([x, y], deg, cx = 12, cy = 12) => {
  const a = (deg * Math.PI) / 180
  return [n(cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a)), n(cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a))]
}
const poly = (pts) => 'M' + pts.map(([x, y]) => `${x} ${y}`).join('L')

/* ---------- bus (front view) ---------- */
export const bus = /*#__PURE__*/ make({
  id: 'bus',
  name: 'Bus',
  category: 'travel',
  tags: ['transit', 'public transport', 'commute', 'school bus', 'coach'],
  root: 'bus',
  layers: [
    { shape: roundRect(6, 17.4, 3.2, 3.8, 1.2) + roundRect(14.8, 17.4, 3.2, 3.8, 1.2), accent: true },
    {
      part: 'body',
      shape: roundRect(4.6, 2.8, 14.8, 15.4, 3),
      dots: roundRect(6.6, 5.4, 10.8, 6.4, 1.4) + circle(8, 15, 1.2) + circle(16, 15, 1.2),
      marks: 'M10.6 15H13.4',
      lines: 'M4.6 6.6H3.6C3.1 6.6 2.8 6.9 2.8 7.4V9.8M19.4 6.6H20.4C20.9 6.6 21.2 6.9 21.2 7.4V9.8',
      w: 1.6,
      glint: 'M6.2 13.4C6.2 12.8 6.2 12.4 6.3 12',
    },
  ],
  pivots: { bus: [12, 21], body: [12, 18.2] },
  motion: [
    M.pop('bus', -0.1, { stiffness: 120, damping: 11 }),
    M.hop('body', -1.6, { stiffness: 230, damping: 7, delay: 0.05, hit: H.land(2, 0.35) }),
    M.swing('body', 3, { stiffness: 190, damping: 6, delay: 0.05 }),
  ],
  sound: { material: 'thud', pitch: 360, gain: 0.85 },
})

/* ---------- train (steam locomotive, side view) ---------- */
const LOCO =
  'M5.6 9V8L5 6.8C4.8 6.3 5.1 5.8 5.6 5.8H8.4C8.9 5.8 9.2 6.3 9 6.8L8.4 8V9H13.8V5.4C13.8 4.8 14.2 4.4 14.8 4.4H20.2' +
  'C20.8 4.4 21.2 4.8 21.2 5.4V15.4C21.2 16.1 20.7 16.6 20 16.6H4C3.3 16.6 2.8 16.1 2.8 15.4V11.4C2.8 10.1 3.8 9 5.1 9Z'

export const train = /*#__PURE__*/ make({
  id: 'train',
  name: 'Train',
  category: 'travel',
  tags: ['railway', 'locomotive', 'steam', 'journey', 'transit'],
  root: 'train',
  layers: [
    { part: 'puff', shape: circle(9.4, 3.8, 1.4) + circle(12.2, 3, 1), hidden: true },
    { shape: circle(6, 18.6, 1.9) + circle(10.6, 18.6, 1.9) + circle(17.4, 18.2, 2.3), dots: circle(17.4, 18.2, 0.8), accent: true },
    { lines: 'M2.6 21.4H21.4', w: 1.4 },
    { part: 'body', shape: LOCO, dots: roundRect(15.6, 6.2, 3.8, 3.4, 0.8), marks: 'M10.8 10.2V13.6', glint: 'M4.4 13.6C4.4 12.4 4.8 11.4 5.6 10.8' },
  ],
  pivots: { train: [12, 20], body: [12, 16.6], puff: [9, 6] },
  motion: [
    M.fromX('train', -5, { stiffness: 90, damping: 12 }),
    M.hop('body', -0.8, { stiffness: 420, damping: 4, hit: H.ends(3, 0.35) }),
    M.flash('puff', { delay: 0.06 }),
    M.fromY('puff', 3, { delay: 0.06, stiffness: 60, damping: 10 }),
    M.pop('puff', -0.6, { delay: 0.06, stiffness: 120, damping: 10 }),
  ],
  sound: { material: 'ratchet', pitch: 640, gain: 0.7 },
})

/* ---------- tram (front view, pantograph on the wire) ---------- */
const TRAM = 'M8.6 7.4H15.4C17.7 7.4 19 8.8 19 11V17C19 17.9 18.3 18.6 17.4 18.6H6.6C5.7 18.6 5 17.9 5 17V11C5 8.8 6.3 7.4 8.6 7.4Z'

export const tram = /*#__PURE__*/ make({
  id: 'tram',
  name: 'Tram',
  category: 'travel',
  tags: ['streetcar', 'trolley', 'light rail', 'city', 'transit'],
  layers: [
    { part: 'wire', lines: 'M2.6 2.8H21.4', w: 1.2 },
    { lines: 'M8.6 18.6L7.8 21.2M15.4 18.6L16.2 21.2', w: 1.6 },
    {
      part: 'body',
      shape: TRAM,
      dots: roundRect(6.8, 9.2, 4.7, 4.4, 1) + roundRect(12.5, 9.2, 4.7, 4.4, 1) + circle(8.2, 16, 0.9) + circle(15.8, 16, 0.9),
      lines: 'M10 7.4L12 5.2L14 7.4M12 5.2V3.6M10.6 3.6H13.4',
      w: 1.4,
      glint: 'M6.6 15.6C6.6 15.2 6.6 14.9 6.7 14.6',
    },
  ],
  pivots: { body: [12, 21], wire: [12, 2.8] },
  motion: [
    M.swing('body', 4, { stiffness: 110, damping: 5, hit: H.ends(2, 0.4) }),
    M.hop('wire', -0.6, { stiffness: 300, damping: 4, delay: 0.04 }),
  ],
  sound: { material: 'chime', pitch: 1300, gain: 0.55 },
})

/* ---------- truck (side view) ---------- */
const TRUCK =
  'M3.8 5H13C13.7 5 14.2 5.5 14.2 6.2V8.4H17.6C18.3 8.4 18.9 8.8 19.2 9.4L21.1 13C21.3 13.3 21.4 13.7 21.4 14.1V16' +
  'C21.4 16.6 20.9 17 20.4 17H20.38A3 3 0 0 0 14.42 17H9.58A3 3 0 0 0 3.62 17H3.6C3 17 2.6 16.6 2.6 16V6.2C2.6 5.5 3.1 5 3.8 5Z'

export const truck = /*#__PURE__*/ make({
  id: 'truck',
  name: 'Truck',
  category: 'travel',
  tags: ['delivery', 'shipping', 'lorry', 'cargo', 'logistics'],
  root: 'truck',
  layers: [
    { shape: circle(6.6, 17.4, 2.2) + circle(17.4, 17.4, 2.2), dots: circle(6.6, 17.4, 0.8) + circle(17.4, 17.4, 0.8), accent: true },
    {
      part: 'body',
      shape: TRUCK,
      dots: roundedPolygon([[15.6, 10], [17.4, 10], [18.9, 12.8], [15.6, 12.8]], 0.5),
      marks: 'M14.2 9V16.4',
      glint: 'M4.6 11.4C4.6 9.6 4.8 8.2 5.4 7.2',
    },
  ],
  pivots: { truck: [12, 19.6], body: [17.4, 17] },
  motion: [
    M.fromX('truck', -6, { stiffness: 90, damping: 12 }),
    M.swing('body', -4, { stiffness: 180, damping: 7, delay: 0.08 }),
    M.hop('body', -1.2, { stiffness: 220, damping: 8, delay: 0.08, hit: H.land(2, 0.35) }),
  ],
  sound: { material: 'thud', pitch: 290, gain: 0.9 },
})

/* ---------- taxi (front view, roof sign) ---------- */
const TAXI =
  'M8.6 6.6H15.4C16.2 6.6 16.9 7.1 17.2 7.8L18.3 10.6H19.6C20.6 10.6 21.4 11.4 21.4 12.4V16.6C21.4 17.3 20.9 17.8 20.2 17.8H3.8' +
  'C3.1 17.8 2.6 17.3 2.6 16.6V12.4C2.6 11.4 3.4 10.6 4.4 10.6H5.7L6.8 7.8C7.1 7.1 7.8 6.6 8.6 6.6Z'

export const taxi = /*#__PURE__*/ make({
  id: 'taxi',
  name: 'Taxi',
  category: 'travel',
  tags: ['cab', 'ride', 'car', 'hail', 'transport'],
  root: 'taxi',
  layers: [
    { shape: roundRect(4.2, 17.2, 3.2, 3.8, 1.2) + roundRect(16.6, 17.2, 3.2, 3.8, 1.2), accent: true },
    { part: 'sign', shape: roundRect(9.4, 3, 5.2, 2.6, 0.9), accent: true },
    {
      part: 'body',
      shape: TAXI,
      dots: roundedPolygon([[8.9, 8], [15.1, 8], [16.2, 10.4], [7.8, 10.4]], 0.5) + circle(6, 13.8, 1.3) + circle(18, 13.8, 1.3),
      marks: 'M9.8 15.4H14.2',
      glint: 'M4.2 14.2C4.2 13.4 4.3 12.8 4.6 12.4',
    },
  ],
  pivots: { taxi: [12, 21], body: [12, 17.8], sign: [12, 5.6] },
  motion: [
    M.hop('body', -1.4, { stiffness: 240, damping: 8 }),
    M.swing('sign', 12, { stiffness: 260, damping: 6, hit: H.ends(2, 0.5) }),
    M.hop('sign', -1.4, { stiffness: 240, damping: 8 }),
  ],
  sound: { material: 'blip', pitch: 760, gain: 0.65 },
})

/* ---------- scooter (motor scooter, side view) ---------- */
const SCOOTER =
  'M3.2 15.8C3.2 13 5.2 11.2 8 11.2H10.2C10.9 11.2 11.4 11.7 11.4 12.4V14.4H13.4C13.9 14.4 14.2 14.1 14.3 13.6L15 8.4C15.1 7.7 15.7 7.2 16.4 7.2H16.8' +
  'C17.5 7.2 18 7.8 18 8.5V14.6C18 16 16.9 17 15.6 17H4.4C3.7 17 3.2 16.5 3.2 15.8Z' +
  roundRect(4.2, 8.6, 6.2, 1.6, 0.8)

export const scooter = /*#__PURE__*/ make({
  id: 'scooter',
  name: 'Scooter',
  category: 'travel',
  tags: ['moped', 'vespa', 'ride', 'delivery', 'city'],
  root: 'scooter',
  layers: [
    { shape: circle(6.4, 19.3, 2.1) + circle(16, 19.3, 2.1), dots: circle(6.4, 19.3, 0.7) + circle(16, 19.3, 0.7), accent: true },
    {
      part: 'body',
      shape: SCOOTER,
      dots: circle(16.5, 9.6, 0.75),
      lines: 'M16.6 7.2V4.8M15 4.6H18.4',
      w: 1.6,
      glint: 'M5 14.6C5.2 13.6 5.8 12.9 6.6 12.6',
    },
  ],
  pivots: { scooter: [12, 21.4], body: [6.4, 19.3] },
  motion: [
    M.fromX('scooter', -4, { stiffness: 140, damping: 11 }),
    M.swing('body', -6, { stiffness: 200, damping: 8, delay: 0.04, hit: H.land(2, 0.35) }),
  ],
  sound: { material: 'ratchet', pitch: 1150, gain: 0.6 },
})

/* ---------- motorcycle (side view) ---------- */
const MOTO_BODY = roundedPolygon([[3.2, 9.8], [9.2, 10.6], [10.8, 8.4], [15, 8.4], [17, 11.6], [13.8, 15.2], [9.2, 15.2], [5.4, 12]], 0.9)

export const motorcycle = /*#__PURE__*/ make({
  id: 'motorcycle',
  name: 'Motorcycle',
  category: 'travel',
  tags: ['motorbike', 'bike', 'ride', 'speed', 'road'],
  root: 'moto',
  layers: [
    {
      part: 'wheels',
      shape: circle(5.8, 16.6, 3.6) + circle(5.8, 16.6, 1.7) + circle(18.2, 16.6, 3.6) + circle(18.2, 16.6, 1.7),
      rule: 'evenodd',
      line: circle(5.8, 16.6, 3.1) + circle(18.2, 16.6, 3.1),
      glint: 'M3 15.4C3.3 14.5 3.9 13.8 4.7 13.4',
    },
    { lines: 'M18.2 16.6L15.8 7.6H14.2M5.8 16.6L9.8 14.8', w: 1.6 },
    { part: 'tank', shape: MOTO_BODY, glint: 'M11.6 10.6L13.8 10.6' },
  ],
  pivots: { moto: [5.8, 20.2] },
  motion: [
    M.fromX('moto', -4, { stiffness: 120, damping: 12 }),
    { part: 'moto', prop: 'rotate', kick: -13, stiffness: 110, damping: 8, hit: H.land(2, 0.35) },
  ],
  sound: { material: 'rocket', pitch: 420, gain: 0.7 },
})

/* ---------- ship ---------- */
const SHIP =
  'M3.4 13H6.4V10.2C6.4 9.5 6.9 9 7.6 9H11.6V6.2C11.6 5.6 12 5.2 12.6 5.2H14.2C14.8 5.2 15.2 5.6 15.2 6.2V9H16.4C17.1 9 17.6 9.5 17.6 10.2V13H20.6' +
  'C21.2 13 21.6 13.6 21.4 14.2L19.6 18.6C19.4 19.1 18.9 19.4 18.4 19.4H5.6C5.1 19.4 4.6 19.1 4.4 18.6L2.6 14.2C2.4 13.6 2.8 13 3.4 13Z'
const WAVE = 'M2.8 21.4C4.2 21.4 4.4 20.6 5.8 20.6C7.2 20.6 7.4 21.4 8.8 21.4C10.2 21.4 10.4 20.6 11.8 20.6C13.2 20.6 13.4 21.4 14.8 21.4'

export const ship = /*#__PURE__*/ make({
  id: 'ship',
  name: 'Ship',
  category: 'travel',
  tags: ['boat', 'cruise', 'ferry', 'sea', 'shipping'],
  layers: [
    { part: 'wave', lines: WAVE, w: 1.4 },
    {
      part: 'ship',
      shape: SHIP,
      dots: roundRect(8, 10.5, 1.8, 1.4, 0.4) + roundRect(10.8, 10.5, 1.8, 1.4, 0.4) + roundRect(13.6, 10.5, 1.8, 1.4, 0.4),
      marks: 'M11.8 7.2H15',
      mw: 1.2,
      glint: 'M4.6 14.8L5.4 16.8',
    },
  ],
  pivots: { ship: [12, 17], wave: [8.8, 21] },
  motion: [
    M.swing('ship', 6, { stiffness: 70, damping: 4, hit: H.ends(2, 0.3) }),
    M.hop('ship', -1.2, { stiffness: 90, damping: 5 }),
    M.nudge('wave', 1.4, { stiffness: 80, damping: 5 }),
  ],
  sound: { material: 'drop', pitch: 360, gain: 0.8 },
})

/* ---------- sailboat ---------- */
const MAINSAIL = 'M11.4 3.4V14.6H5C4.4 14.6 4.1 14 4.4 13.5L10.4 3.1C10.7 2.6 11.4 2.8 11.4 3.4Z'
const JIB = 'M13.4 5.6V14.6H18.4C19 14.6 19.3 14 19 13.5L14.4 5.3C14.1 4.8 13.4 5 13.4 5.6Z'
const HULL = 'M3.4 16.4H20.6C21.2 16.4 21.6 17 21.3 17.5L20 19.8C19.7 20.3 19.2 20.6 18.6 20.6H5.4C4.8 20.6 4.3 20.3 4 19.8L2.7 17.5C2.4 17 2.8 16.4 3.4 16.4Z'

export const sailboat = /*#__PURE__*/ make({
  id: 'sailboat',
  name: 'Sailboat',
  category: 'travel',
  tags: ['boat', 'sail', 'yacht', 'sea', 'holiday'],
  root: 'boat',
  layers: [
    { shape: HULL, lines: 'M12.4 2.6V16.4', w: 1.4, accent: true },
    { part: 'sails', shape: MAINSAIL + JIB, glint: 'M8.4 9.6L9.8 7.2' },
  ],
  pivots: { boat: [12, 19.4], sails: [12.4, 15] },
  motion: [
    M.swing('boat', 7, { stiffness: 60, damping: 4, hit: H.ends(2, 0.3) }),
    M.stretchX('sails', -0.2, { stiffness: 160, damping: 6 }),
  ],
  sound: { material: 'wood', pitch: 520, gain: 0.75 },
})

/* ---------- helicopter ---------- */
const HELI =
  'M10 7.2H13.2C15.1 7.2 16.5 8.3 16.9 9.9L20.2 9.4V8C20.2 7.4 20.6 7 21.2 7C21.5 7 21.8 7.3 21.8 7.6V11.6C21.8 12 21.5 12.3 21.1 12.3L16.7 12.8' +
  'C16.1 14.8 14.3 16 12.1 16H9.6C6.8 16 4.6 14 4.6 11.6C4.6 9.2 6.8 7.2 10 7.2Z'

export const helicopter = /*#__PURE__*/ make({
  id: 'helicopter',
  name: 'Helicopter',
  category: 'travel',
  tags: ['chopper', 'aircraft', 'flight', 'rescue', 'rotor'],
  root: 'heli',
  layers: [
    { part: 'rotor', lines: 'M5.2 4.2H18.8', w: 1.8 },
    { lines: 'M11.4 4.4V7.2M6.4 19H16.4M8.6 16V19M14 16V19', w: 1.5 },
    { part: 'body', shape: HELI, dots: 'M5.9 11.2C6.1 9.7 7.4 8.6 9 8.6H10.6V11.6H6.3C6 11.6 5.9 11.4 5.9 11.2Z', glint: 'M12.4 9.2C13.4 9.2 14.4 9.6 15 10.2' },
  ],
  pivots: { heli: [11.4, 12], rotor: [12, 4.2] },
  motion: [
    M.hop('heli', -2, { stiffness: 60, damping: 6 }),
    M.swing('heli', -5, { stiffness: 80, damping: 6 }),
    { part: 'rotor', prop: 'scaleX', kick: -0.55, stiffness: 700, damping: 2.5, hit: H.ends(6, 0.35) },
  ],
  sound: { material: 'thud', pitch: 480, gain: 0.6 },
})

/* ---------- ufo ---------- */
const UFO =
  'M7.2 10.9C7.6 7.8 9.6 5.4 12 5.4C14.4 5.4 16.4 7.8 16.8 10.9C19.6 11.4 21.4 12.3 21.4 13.4C21.4 15.2 17.2 16.6 12 16.6' +
  'C6.8 16.6 2.6 15.2 2.6 13.4C2.6 12.3 4.4 11.4 7.2 10.9Z'

export const ufo = /*#__PURE__*/ make({
  id: 'ufo',
  name: 'UFO',
  category: 'travel',
  tags: ['alien', 'space', 'saucer', 'sci-fi', 'mystery'],
  root: 'ufo',
  layers: [
    { part: 'beam', lines: 'M9.2 18.6L7.8 21.4M12 18.8V21.6M14.8 18.6L16.2 21.4', w: 1.5, hidden: true },
    {
      part: 'saucer',
      shape: UFO,
      marks: 'M7.4 11.6C10.4 12.4 13.6 12.4 16.6 11.6',
      mw: 1.2,
      dots: circle(6.6, 14, 0.8) + circle(12, 14.7, 0.8) + circle(17.4, 14, 0.8),
      glint: 'M9.2 9.4C9.4 8.2 10 7.3 10.8 6.8',
    },
  ],
  pivots: { ufo: [12, 11], beam: [12, 18.6] },
  motion: [
    M.hop('ufo', -2.4, { stiffness: 50, damping: 5 }),
    M.swing('ufo', 9, { stiffness: 90, damping: 5, hit: H.ends(2, 0.4) }),
    M.flash('beam', { delay: 0.12 }),
    M.stretchY('beam', -0.6, { delay: 0.12, stiffness: 120, damping: 10 }),
  ],
  sound: { material: 'zap', pitch: 520, gain: 0.6 },
})

/* ---------- parachute ---------- */
const CANOPY =
  'M3 11.4C3 6.4 7 2.8 12 2.8C17 2.8 21 6.4 21 11.4C19.8 10.6 18.2 10.6 17 11.4C15.6 10.4 13.6 10.2 12 11.2' +
  'C10.4 10.2 8.4 10.4 7 11.4C5.8 10.6 4.2 10.6 3 11.4Z'

export const parachute = /*#__PURE__*/ make({
  id: 'parachute',
  name: 'Parachute',
  category: 'travel',
  tags: ['skydive', 'drop', 'land', 'safe', 'delivery'],
  root: 'chute',
  layers: [
    { lines: 'M3.4 11.8L10.4 17.8M7.2 11.8L10.8 17.6M16.8 11.8L13.2 17.6M20.6 11.8L13.6 17.8', w: 1.2 },
    { part: 'load', shape: roundRect(10, 17.4, 4, 3.8, 1), accent: true },
    { part: 'canopy', shape: CANOPY, marks: 'M8.8 3.6C7.8 5.6 7.2 8.4 7 11M15.2 3.6C16.2 5.6 16.8 8.4 17 11', mw: 1.2, glint: 'M5.4 7.8C6.2 6.2 7.2 5.2 8.4 4.6' },
  ],
  pivots: { chute: [12, 6], canopy: [12, 11], load: [12, 17.4] },
  motion: [
    M.fromY('chute', -4, { stiffness: 40, damping: 9 }),
    M.swing('chute', 10, { stiffness: 50, damping: 4, hit: H.ends(2, 0.35) }),
    M.stretchX('canopy', -0.12, { stiffness: 160, damping: 6 }),
  ],
  sound: { material: 'paper', pitch: 700, gain: 0.8 },
})

/* ---------- fuel pump ---------- */
export const fuel = /*#__PURE__*/ make({
  id: 'fuel',
  name: 'Fuel',
  category: 'travel',
  tags: ['gas', 'petrol', 'station', 'refuel', 'energy'],
  layers: [
    { part: 'hose', lines: 'M15 8.2H16.6C17.4 8.2 18 8.8 18 9.6V13.4C18 14.2 18.6 14.8 19.4 14.8C20.2 14.8 20.8 14.2 20.8 13.4V7.4L19 5.4', w: 1.6 },
    {
      part: 'pump',
      shape: 'M6 2.8H13C14.1 2.8 15 3.7 15 4.8V19.4H15.4C15.9 19.4 16.2 19.7 16.2 20.2V20.6C16.2 21 15.9 21.2 15.6 21.2H3.4C3.1 21.2 2.8 21 2.8 20.6V20.2C2.8 19.7 3.1 19.4 3.6 19.4H4V4.8C4 3.7 4.9 2.8 6 2.8Z',
      dots: roundRect(6.2, 5.2, 6.6, 4.4, 1),
      marks: 'M7.4 13H11.6',
      glint: 'M5.8 16.4C5.8 14.6 5.8 13 5.9 11.6',
    },
  ],
  pivots: { pump: [9.5, 21], hose: [15, 8.2] },
  motion: [
    M.stretchY('pump', -0.1, { stiffness: 280, damping: 9, hit: H.start }),
    M.swing('hose', 14, { stiffness: 110, damping: 5, delay: 0.04, hit: H.ends(2, 0.3) }),
  ],
  sound: { material: 'bubble', pitch: 420, gain: 0.8 },
})

/* ---------- traffic light ---------- */
const LAMP_Y = [6.4, 10.8, 15.2]

export const trafficLight = /*#__PURE__*/ make({
  id: 'trafficLight',
  name: 'Traffic light',
  category: 'travel',
  tags: ['signal', 'stop', 'go', 'road', 'status'],
  layers: [
    { lines: 'M12 19.2V21.6', w: 2 },
    {
      part: 'box',
      shape: roundRect(7.4, 2.4, 9.2, 16.8, 3.2),
      marks: LAMP_Y.map((y) => circle(12, y, 1.7)).join(''),
      mw: 1.3,
      glint: 'M9 9C9 7.6 9 6.4 9.1 5.4',
    },
    ...LAMP_Y.map((y, i) => ({ part: `lamp${i + 1}`, shape: circle(12, y, 1), lines: `M4.8 ${y}H6M18 ${y}H19.2`, w: 1.4, accent: true, hidden: true })),
  ],
  pivots: { box: [12, 21.6], lamp1: [12, 6.4], lamp2: [12, 10.8], lamp3: [12, 15.2] },
  motion: [
    M.swing('box', 3, { stiffness: 140, damping: 6 }),
    ...[0, 1, 2].map((i) => ({ part: `lamp${i + 1}`, prop: 'opacity', rest: 0, kick: 2.6, stiffness: 14, damping: 5, clamp: [0, 1], delay: i * 0.22, hit: H.at({ pitch: 1 + i * 0.12 }) })),
    ...[0, 1, 2].map((i) => M.pop(`lamp${i + 1}`, 0.3, { delay: i * 0.22, stiffness: 300, damping: 10 })),
  ],
  sound: { material: 'blip', pitch: 900, gain: 0.6 },
})

/* ---------- luggage ---------- */
export const luggage = /*#__PURE__*/ make({
  id: 'luggage',
  name: 'Luggage',
  category: 'travel',
  tags: ['suitcase', 'baggage', 'trip', 'travel', 'packing'],
  root: 'bag',
  layers: [
    { shape: circle(8.2, 20.6, 1.1) + circle(15.8, 20.6, 1.1), lines: 'M9.6 6.4V4.6C9.6 3.9 10.1 3.4 10.8 3.4H13.2C13.9 3.4 14.4 3.9 14.4 4.6V6.4', w: 1.6, accent: true },
    { part: 'case', shape: roundRect(5, 6.4, 14, 13.2, 2.6), marks: 'M9 9.4V16.6M15 9.4V16.6', glint: 'M6.8 12.6C6.8 11 7 9.6 7.6 8.6' },
  ],
  pivots: { bag: [8.2, 21.6], case: [12, 19.6] },
  motion: [
    { part: 'bag', prop: 'rotate', kick: -10, stiffness: 150, damping: 8, hit: H.land(2, 0.35) },
    M.stretchY('case', -0.06, { stiffness: 300, damping: 9, delay: 0.1 }),
  ],
  sound: { material: 'latch', pitch: 640, gain: 0.75 },
})

/* ---------- passport ---------- */
export const passport = /*#__PURE__*/ make({
  id: 'passport',
  name: 'Passport',
  category: 'travel',
  tags: ['travel', 'id', 'identity', 'border', 'document'],
  layers: [
    {
      part: 'book',
      shape: roundRect(5, 2.8, 14, 18.4, 2.2),
      marks: circle(12, 10, 3.4) + 'M8.8 10H15.2M12 6.8C10.8 8.4 10.8 11.6 12 13.2C13.2 11.6 13.2 8.4 12 6.8M9.4 17H14.6',
      mw: 1.3,
      glint: 'M7 9.6C7 7.8 7.2 6.4 7.8 5.4',
    },
  ],
  pivots: { book: [5, 21.2] },
  motion: [
    { part: 'book', prop: 'rotate', kick: -10, stiffness: 150, damping: 8, hit: H.land(2, 0.35) },
    M.stretchY('book', -0.05, { stiffness: 300, damping: 9, delay: 0.12 }),
  ],
  sound: { material: 'paper', pitch: 820, gain: 0.8 },
})

/* ---------- tent ---------- */
export const tent = /*#__PURE__*/ make({
  id: 'tent',
  name: 'Tent',
  category: 'places',
  tags: ['camping', 'outdoors', 'camp', 'trip', 'adventure'],
  layers: [
    { part: 'flag', shape: roundedPolygon([[12.6, 2.2], [16, 3.2], [12.6, 4.2]], 0.4), accent: true },
    {
      part: 'tent',
      shape: roundedPolygon([[12, 4.6], [21, 19.8], [3, 19.8]], 1.2),
      dots: roundedPolygon([[12, 11.2], [15.3, 20.2], [8.7, 20.2]], 0.5),
      lines: 'M12 4.8V2.4',
      w: 1.5,
      glint: 'M7.2 15.6L9.2 12.2',
    },
  ],
  pivots: { tent: [12, 19.8], flag: [12.6, 3.2] },
  motion: [
    M.stretchX('tent', -0.07, { stiffness: 200, damping: 6 }),
    { part: 'flag', prop: 'scaleX', kick: -0.45, stiffness: 320, damping: 4, hit: H.ends(3, 0.3) },
    M.swing('flag', 10, { stiffness: 200, damping: 5 }),
  ],
  sound: { material: 'pluck', pitch: 520, gain: 0.7 },
})

/* ---------- campfire ---------- */
const FIRE =
  'M12 17.2C9.4 17.2 7.6 15.3 7.6 12.9C7.6 10.4 9.4 9 10.4 7C10.9 6 11 4.8 10.8 3.4C13.6 4.8 15.2 7.2 15.4 9.6C15.9 9.2 16.2 8.6 16.4 7.9' +
  'C17.1 9.3 16.4 11.2 16.4 12.9C16.4 15.3 14.6 17.2 12 17.2Z'
const FIRE_CORE = 'M12 15.8C10.9 15.8 10.1 15 10.1 14C10.1 12.8 11.2 12 11.6 10.8C12.9 11.6 13.9 12.7 13.9 14C13.9 15 13.1 15.8 12 15.8Z'

export const campfire = /*#__PURE__*/ make({
  id: 'campfire',
  name: 'Campfire',
  category: 'places',
  tags: ['camping', 'fire', 'cozy', 'outdoors', 'warm'],
  layers: [
    { part: 'sparks', shape: circle(17.8, 5.6, 0.7) + circle(6.2, 7.6, 0.6) + circle(15.2, 2.8, 0.5), accent: true, hidden: true },
    { part: 'flame', shape: FIRE, dots: FIRE_CORE, glint: 'M9.6 12.4C9.8 11.4 10.3 10.6 10.9 9.9' },
    { lines: 'M4.6 20.6L19.4 16.8M4.6 16.8L19.4 20.6', w: 2.2 },
  ],
  pivots: { flame: [12, 17.2], sparks: [12, 6] },
  motion: [
    { part: 'flame', prop: 'scaleY', kick: 0.24, stiffness: 260, damping: 3, hit: H.ends(4, 0.3) },
    M.swing('flame', 6, { stiffness: 150, damping: 4 }),
    M.flash('sparks', { delay: 0.1 }),
    M.fromY('sparks', 3, { delay: 0.1, stiffness: 50, damping: 9 }),
  ],
  sound: { material: 'ratchet', pitch: 1400, gain: 0.45 },
})

/* ---------- lighthouse ---------- */
export const lighthouse = /*#__PURE__*/ make({
  id: 'lighthouse',
  name: 'Lighthouse',
  category: 'places',
  tags: ['beacon', 'guide', 'coast', 'sea', 'navigation'],
  layers: [
    { part: 'beam', lines: 'M16.4 6L21 4.4M16.4 8.2L21 9.8', w: 1.5 },
    {
      part: 'tower',
      shape: roundedPolygon([[9.6, 9.8], [14.4, 9.8], [16.4, 21], [7.6, 21]], 0.8),
      marks: 'M9.3 13.6H14.7M8.7 17.4H15.3',
      glint: 'M9.4 19.4L10 15.6',
    },
    { part: 'lamp', shape: roundRect(9.4, 5.4, 5.2, 3.4, 0.8) + roundedPolygon([[12, 2.4], [15.4, 4.7], [8.6, 4.7]], 0.5), accent: true },
  ],
  pivots: { beam: [12, 7.1], lamp: [12, 8.8], tower: [12, 21] },
  motion: [
    { part: 'beam', prop: 'scaleX', from: -2, stiffness: 50, damping: 9, hit: H.start },
    M.pop('lamp', 0.12, { stiffness: 260, damping: 8, delay: 0.1 }),
  ],
  sound: { material: 'chime', pitch: 760, gain: 0.6 },
})

/* ---------- castle ---------- */
const CASTLE_PTS = [
  [3.4, 20.6], [3.4, 3.6], [5, 3.6], [5, 5.2], [6.4, 5.2], [6.4, 3.6], [8, 3.6], [8, 8.4], [9.6, 8.4], [9.6, 7], [11.2, 7], [11.2, 8.4],
  [12.8, 8.4], [12.8, 7], [14.4, 7], [14.4, 8.4], [16, 8.4], [16, 3.6], [17.6, 3.6], [17.6, 5.2], [19, 5.2], [19, 3.6], [20.6, 3.6], [20.6, 20.6],
]

export const castle = /*#__PURE__*/ make({
  id: 'castle',
  name: 'Castle',
  category: 'places',
  tags: ['fortress', 'kingdom', 'fantasy', 'security', 'landmark'],
  layers: [
    { part: 'flag', shape: roundedPolygon([[12.4, 2.2], [15.6, 3.2], [12.4, 4.2]], 0.4), accent: true },
    {
      part: 'castle',
      shape: roundedPolygon(CASTLE_PTS, 0.4),
      dots: 'M9.8 20.8V17C9.8 15.8 10.8 14.8 12 14.8C13.2 14.8 14.2 15.8 14.2 17V20.8Z' + roundRect(5, 9.6, 1.4, 2.6, 0.7) + roundRect(17.6, 9.6, 1.4, 2.6, 0.7),
      lines: 'M12 8.4V2.4',
      w: 1.4,
      glint: 'M5 17.4V14.4',
    },
  ],
  pivots: { castle: [12, 20.6], flag: [12.4, 3.2] },
  motion: [
    M.stretchY('castle', -0.06, { stiffness: 260, damping: 9, hit: H.start }),
    { part: 'flag', prop: 'scaleX', kick: -0.5, stiffness: 300, damping: 4, delay: 0.05 },
    M.swing('flag', -10, { stiffness: 200, damping: 5, delay: 0.05 }),
  ],
  sound: { material: 'wood', pitch: 440, gain: 0.85 },
})

/* ---------- bank ---------- */
const COLS = [5.4, 9.8, 14.2, 18.6].map((c) => roundRect(c - 1.2, 10, 2.4, 7.4, 0.6)).join('')

export const bank = /*#__PURE__*/ make({
  id: 'bank',
  name: 'Bank',
  category: 'places',
  tags: ['finance', 'money', 'institution', 'savings', 'building'],
  layers: [
    { part: 'base', shape: COLS + roundRect(3.2, 18.4, 17.6, 2.6, 0.8), glint: 'M4.6 15.6V12.2' },
    { part: 'roof', shape: roundedPolygon([[12, 2.8], [20.8, 7.4], [20.8, 8.8], [3.2, 8.8], [3.2, 7.4]], 0.7), dots: circle(12, 6.3, 1.1), glint: 'M6.6 7.2L9.4 5.6' },
  ],
  pivots: { roof: [12, 8.8], base: [12, 21] },
  motion: [
    M.fromY('roof', -3, { stiffness: 210, damping: 10, hit: H.land(2, 0.35) }),
    M.stretchY('base', -0.05, { stiffness: 300, damping: 9, delay: 0.1 }),
  ],
  sound: { material: 'metal', pitch: 1100, gain: 0.65 },
})

/* ---------- store ---------- */
const AWNING =
  'M4.6 3.2H19.4C19.9 3.2 20.3 3.5 20.4 4L21.4 8.2A2.35 2.35 0 0 1 16.7 8.2A2.35 2.35 0 0 1 12 8.2A2.35 2.35 0 0 1 7.3 8.2' +
  'A2.35 2.35 0 0 1 2.6 8.2L3.6 4C3.7 3.5 4.1 3.2 4.6 3.2Z'

export const store = /*#__PURE__*/ make({
  id: 'store',
  name: 'Store',
  category: 'places',
  tags: ['shop', 'market', 'retail', 'storefront', 'buy'],
  layers: [
    { part: 'shop', shape: roundRect(4.2, 11.6, 15.6, 9.6, 1.4), dots: roundRect(6.4, 14.4, 4, 7, 0.8) + roundRect(12.6, 14.4, 5, 3.8, 0.8), glint: 'M5.6 19.4V18' },
    { part: 'awning', shape: AWNING, marks: 'M7.8 3.8L7.3 8.2M12 3.8V8.2M16.2 3.8L16.7 8.2', mw: 1.1, glint: 'M4.6 6.6L5 5' },
  ],
  pivots: { awning: [12, 3.2], shop: [12, 21.2] },
  motion: [
    { part: 'awning', prop: 'scaleY', kick: 0.18, stiffness: 240, damping: 5, hit: H.ends(2, 0.4) },
    M.stretchY('shop', -0.04, { stiffness: 300, damping: 9 }),
  ],
  sound: { material: 'chime', pitch: 1500, gain: 0.5 },
})

/* ---------- hospital ---------- */
const PLUS = roundedPolygon(
  [[11.25, 3.4], [12.75, 3.4], [12.75, 4.85], [14.2, 4.85], [14.2, 6.35], [12.75, 6.35], [12.75, 7.8], [11.25, 7.8], [11.25, 6.35], [9.8, 6.35], [9.8, 4.85], [11.25, 4.85]],
  0.3,
)

export const hospital = /*#__PURE__*/ make({
  id: 'hospital',
  name: 'Hospital',
  category: 'places',
  tags: ['health', 'medical', 'clinic', 'emergency', 'care'],
  layers: [
    {
      part: 'building',
      shape: roundRect(3.6, 9.6, 16.8, 11.6, 1.6),
      dots: roundRect(5.8, 12.4, 2.6, 2.6, 0.5) + roundRect(15.6, 12.4, 2.6, 2.6, 0.5) + roundRect(10.2, 15.4, 3.6, 6, 0.8),
      glint: 'M5.4 19.2V17.4',
    },
    { part: 'sign', shape: roundRect(7.8, 2.4, 8.4, 6.4, 1.8), dots: PLUS, glint: 'M9.2 6.2C9.2 5.2 9.4 4.4 9.9 3.9' },
  ],
  pivots: { sign: [12, 5.6], building: [12, 21.2] },
  motion: [
    { part: 'sign', prop: 'scale', kick: 0.22, stiffness: 380, damping: 6, hit: H.ends(2, 0.45) },
    M.stretchY('building', -0.04, { stiffness: 300, damping: 9 }),
  ],
  sound: { material: 'blip', pitch: 1250, gain: 0.55 },
})

/* ---------- school ---------- */
export const school = /*#__PURE__*/ make({
  id: 'school',
  name: 'School',
  category: 'places',
  tags: ['education', 'learn', 'class', 'academy', 'building'],
  layers: [
    { part: 'bell', shape: 'M12 4.2C12.7 4.2 13.1 4.8 13.1 5.5V6.6H10.9V5.5C10.9 4.8 11.3 4.2 12 4.2Z', accent: true },
    {
      part: 'school',
      shape: roundedPolygon([[3, 12.4], [12, 7.4], [21, 12.4], [21, 13.4], [19.6, 13.4], [19.6, 21], [4.4, 21], [4.4, 13.4], [3, 13.4]], 0.6),
      dots:
        'M10.2 21.2V17.6C10.2 16.6 11 15.8 12 15.8C13 15.8 13.8 16.6 13.8 17.6V21.2Z' +
        roundRect(6.2, 15.2, 2.4, 2.4, 0.5) + roundRect(15.4, 15.2, 2.4, 2.4, 0.5) + circle(12, 12, 1.1),
      lines: 'M9.8 8.8V4.8M14.2 8.8V4.8M8.8 4.8L12 2.6L15.2 4.8',
      w: 1.4,
      glint: 'M6 19.6V18.4',
    },
  ],
  pivots: { bell: [12, 3.6], school: [12, 21] },
  motion: [
    M.swing('bell', 26, { stiffness: 170, damping: 4, hit: H.ends(3, 0.35) }),
    M.stretchY('school', -0.04, { stiffness: 300, damping: 9 }),
  ],
  sound: { material: 'metal', pitch: 1300, gain: 0.6 },
})

/* ---------- factory ---------- */
const FACTORY_PTS = [[3.4, 21], [3.4, 5.4], [6.6, 5.4], [6.6, 11.6], [11, 8.6], [11, 11.6], [15.6, 8.6], [15.6, 11.6], [20.6, 8.6], [20.6, 21]]

export const factory = /*#__PURE__*/ make({
  id: 'factory',
  name: 'Factory',
  category: 'places',
  tags: ['industry', 'plant', 'manufacturing', 'production', 'build'],
  layers: [
    { part: 'puff', shape: circle(6.4, 3.2, 1.2) + circle(9.2, 2.8, 0.9), hidden: true },
    {
      part: 'plant',
      shape: roundedPolygon(FACTORY_PTS, 0.6),
      dots: roundRect(8.4, 14.2, 2.4, 2.4, 0.5) + roundRect(12.8, 14.2, 2.4, 2.4, 0.5) + roundRect(17, 14.2, 2.4, 2.4, 0.5),
      glint: 'M4.8 17.6V12.4',
    },
  ],
  pivots: { plant: [12, 21], puff: [6.4, 5] },
  motion: [
    M.stretchY('plant', -0.05, { stiffness: 300, damping: 8, hit: H.start }),
    M.flash('puff', { delay: 0.12 }),
    M.fromY('puff', 2.6, { delay: 0.12, stiffness: 60, damping: 10 }),
    M.pop('puff', -0.6, { delay: 0.12, stiffness: 140, damping: 10, hit: H.at({ pitch: 1.3, gain: 0.5 }) }),
  ],
  sound: { material: 'shutter', pitch: 520, gain: 0.7 },
})

/* ---------- city skyline ---------- */
const sq = (x, y) => roundRect(x, y, 1.6, 1.6, 0.4)

export const city = /*#__PURE__*/ make({
  id: 'city',
  name: 'City',
  category: 'places',
  tags: ['skyline', 'town', 'urban', 'buildings', 'downtown'],
  layers: [
    { part: 'b1', shape: roundRect(3, 9.4, 5.2, 11.8, 1), dots: sq(4.8, 11.6) + sq(4.8, 15) },
    { part: 'b3', shape: roundRect(15.8, 11.6, 5.2, 9.6, 1), dots: sq(17.6, 13.8) },
    { part: 'b2', shape: roundRect(8.8, 3, 6.4, 18.2, 1.2), dots: sq(10.2, 5.6) + sq(12.2, 5.6) + sq(10.2, 9.2) + sq(12.2, 9.2), glint: 'M10.4 17.8V13.6' },
  ],
  pivots: { b1: [5.6, 21.2], b2: [12, 21.2], b3: [18.4, 21.2] },
  motion: [
    M.stretchY('b1', -0.5, { stiffness: 260, damping: 11, hit: H.at({ pitch: 1.2 }) }),
    M.stretchY('b3', -0.5, { stiffness: 260, damping: 11, delay: 0.1, hit: H.at({ pitch: 1.1 }) }),
    M.stretchY('b2', -0.5, { stiffness: 220, damping: 10, delay: 0.2, hit: H.at({ pitch: 0.9 }) }),
  ],
  sound: { material: 'wood', pitch: 640, gain: 0.75 },
})

/* ---------- bridge ---------- */
const BRIDGE = 'M2.6 9.4H21.4V12.2H20.4V19.4H17.8C17.6 16.2 15.2 13.6 12 13.6C8.8 13.6 6.4 16.2 6.2 19.4H3.6V12.2H2.6Z'

export const bridge = /*#__PURE__*/ make({
  id: 'bridge',
  name: 'Bridge',
  category: 'places',
  tags: ['connect', 'link', 'crossing', 'river', 'path'],
  layers: [
    { part: 'water', lines: 'M8.2 21C9.4 21 9.6 20.2 10.8 20.2C12 20.2 12.2 21 13.4 21C14.6 21 14.8 20.2 16 20.2', w: 1.4 },
    {
      part: 'bridge',
      shape: BRIDGE,
      lines: 'M3 6.6H21M5.4 6.6V9.4M9.8 6.6V9.4M14.2 6.6V9.4M18.6 6.6V9.4',
      w: 1.3,
      glint: 'M4.6 17.6V14',
    },
  ],
  pivots: { bridge: [12, 19.4], water: [12, 20.6] },
  motion: [
    M.stretchY('bridge', 0.08, { stiffness: 260, damping: 7, hit: H.land(2, 0.35) }),
    M.nudge('water', 1.6, { stiffness: 70, damping: 4 }),
  ],
  sound: { material: 'wood', pitch: 380, gain: 0.85 },
})

/* ---------- ferris wheel ---------- */
const FW = [12, 10.2]
const FW_ANG = [30, 90, 150, 210, 270, 330]
const fwAt = (r, deg) => [n(FW[0] + r * Math.cos((deg * Math.PI) / 180)), n(FW[1] + r * Math.sin((deg * Math.PI) / 180))]

export const ferrisWheel = /*#__PURE__*/ make({
  id: 'ferrisWheel',
  name: 'Ferris wheel',
  category: 'places',
  tags: ['fair', 'amusement', 'fun', 'park', 'ride'],
  layers: [
    { lines: 'M12 10.2L7.4 21.2M12 10.2L16.6 21.2M5.6 21.2H18.4', w: 1.6 },
    {
      part: 'wheel',
      shape: circle(...FW, 7) + circle(...FW, 5.6),
      rule: 'evenodd',
      line: circle(...FW, 6.3),
      lines: FW_ANG.map((a) => { const p = fwAt(1.2, a); const q = fwAt(5.6, a); return `M${p[0]} ${p[1]}L${q[0]} ${q[1]}` }).join(''),
      w: 1.1,
      glint: 'M6.4 7.8C6.9 6.4 7.9 5.3 9.2 4.7',
    },
    { part: 'cabins', shape: FW_ANG.map((a) => circle(...fwAt(7, a), 1.2)).join('') + circle(...FW, 1.3), accent: true },
  ],
  pivots: { wheel: FW, cabins: FW },
  motion: [
    M.spin('wheel', -60, { stiffness: 34, damping: 8, hit: H.start }),
    M.spin('cabins', -60, { stiffness: 34, damping: 8 }),
  ],
  sound: { material: 'ratchet', pitch: 520, gain: 0.65 },
})

/* ---------- island ---------- */
const PALM_C = [13.6, 7.2]
/** A crescent frond from the crown to `tip`, bulging by `b`. */
const frond = (tip, b) => {
  const [cx, cy] = PALM_C
  const [tx, ty] = tip
  const len = Math.hypot(tx - cx, ty - cy)
  const px = (-(ty - cy) / len) * b
  const py = ((tx - cx) / len) * b
  const mx = (cx + tx) / 2
  const my = (cy + ty) / 2
  return `M${cx} ${cy}Q${n(mx + px)} ${n(my + py)} ${tx} ${ty}Q${n(mx + px * 0.2)} ${n(my + py * 0.2)} ${cx} ${cy}Z`
}
const FRONDS = frond([6.6, 9.8], 2.6) + frond([8, 3.6], 2) + frond([19, 3.2], -2) + frond([20.2, 9.2], -2.6)

export const island = /*#__PURE__*/ make({
  id: 'island',
  name: 'Island',
  category: 'places',
  tags: ['beach', 'holiday', 'vacation', 'tropical', 'palm'],
  layers: [
    { part: 'sea', lines: 'M2.8 21.6C4 21.6 4.2 20.9 5.4 20.9C6.6 20.9 6.8 21.6 8 21.6M16 21.6C17.2 21.6 17.4 20.9 18.6 20.9C19.8 20.9 20 21.6 21.2 21.6', w: 1.3 },
    { part: 'palm', shape: FRONDS, lines: 'M11.2 15.4C11.2 12.4 11.8 9.6 13.4 7.6', w: 1.8 },
    { shape: 'M3.6 19.4C4.8 16.6 8.2 15 12 15C15.8 15 19.2 16.6 20.4 19.4C20.6 19.8 20.3 20.2 19.8 20.2H4.2C3.7 20.2 3.4 19.8 3.6 19.4Z', glint: 'M6.4 18.2C7.2 17.4 8.2 16.8 9.4 16.5' },
  ],
  pivots: { palm: [11.2, 15.6], sea: [12, 21.2] },
  motion: [
    M.swing('palm', 7, { stiffness: 70, damping: 4, hit: H.ends(2, 0.3) }),
    M.nudge('sea', 1.2, { stiffness: 60, damping: 4 }),
  ],
  sound: { material: 'paper', pitch: 560, gain: 0.75 },
})

/* ---------- football (soccer ball) ---------- */
const BALL_ANG = [0, 1, 2, 3, 4].map((i) => -90 + i * 72)
const polar = (r, deg, cx = 12, cy = 12) => [n(cx + r * Math.cos((deg * Math.PI) / 180)), n(cy + r * Math.sin((deg * Math.PI) / 180))]
const SEAMS = BALL_ANG.map((a) => {
  const p = polar(3.2, a)
  const q = polar(5.8, a)
  const l = polar(8.6, a - 22)
  const r = polar(8.6, a + 22)
  return `M${p[0]} ${p[1]}L${q[0]} ${q[1]}L${l[0]} ${l[1]}M${q[0]} ${q[1]}L${r[0]} ${r[1]}`
}).join('')

export const football = /*#__PURE__*/ make({
  id: 'football',
  name: 'Football',
  category: 'sports',
  tags: ['soccer', 'ball', 'sport', 'goal', 'match'],
  root: 'ball',
  layers: [
    {
      part: 'skin',
      shape: circle(12, 12, 9.2),
      line: circle(12, 12, 8.5),
      dots: roundedPolygon(BALL_ANG.map((a) => polar(3.3, a)), 0.5),
      marks: SEAMS,
      mw: 1.2,
      glint: 'M5.4 10.2C5.8 8.4 6.8 7 8.2 6.1',
    },
  ],
  pivots: { ball: [12, 21.2], skin: [12, 12] },
  motion: [
    M.fromY('ball', -6, { stiffness: 220, damping: 9, hit: H.land(3, 0.3) }),
    M.spin('skin', -100, { stiffness: 60, damping: 10 }),
    M.stretchY('ball', -0.1, { stiffness: 320, damping: 8, delay: 0.1 }),
  ],
  sound: { material: 'thud', pitch: 500, gain: 0.85 },
})

/* ---------- basketball ---------- */
export const basketball = /*#__PURE__*/ make({
  id: 'basketball',
  name: 'Basketball',
  category: 'sports',
  tags: ['ball', 'hoops', 'sport', 'game', 'team'],
  root: 'ball',
  layers: [
    {
      part: 'skin',
      shape: circle(12, 12, 9.2),
      line: circle(12, 12, 8.5),
      marks: 'M12 3.6V20.4M3.6 12H20.4M6 5.8C7.9 7.4 9 9.6 9 12C9 14.4 7.9 16.6 6 18.2M18 5.8C16.1 7.4 15 9.6 15 12C15 14.4 16.1 16.6 18 18.2',
      mw: 1.3,
      glint: 'M5.2 9.6C5.6 8.2 6.4 7 7.4 6.2',
    },
  ],
  pivots: { ball: [12, 21.2], skin: [12, 12] },
  motion: [
    M.fromY('ball', -6.5, { stiffness: 260, damping: 7, hit: H.land(3, 0.3) }),
    M.stretchY('ball', -0.12, { stiffness: 340, damping: 7, delay: 0.08 }),
    M.swing('skin', 20, { stiffness: 90, damping: 7 }),
  ],
  sound: { material: 'thud', pitch: 360, gain: 0.9 },
})

/* ---------- baseball ---------- */
const BB_SEAMS =
  'M5.6 5.4C7.9 7.6 8.9 9.8 8.9 12C8.9 14.2 7.9 16.4 5.6 18.6M18.4 5.4C16.1 7.6 15.1 9.8 15.1 12C15.1 14.2 16.1 16.4 18.4 18.6'
const BB_STITCH =
  'M6.4 8.4L8 7.4M7.4 11L9.2 10.6M7.4 13L9.2 13.4M6.4 15.6L8 16.6M17.6 8.4L16 7.4M16.6 11L14.8 10.6M16.6 13L14.8 13.4M17.6 15.6L16 16.6'

export const baseball = /*#__PURE__*/ make({
  id: 'baseball',
  name: 'Baseball',
  category: 'sports',
  tags: ['ball', 'sport', 'pitch', 'game', 'softball'],
  root: 'ball',
  layers: [
    { part: 'skin', shape: circle(12, 12, 9.2), line: circle(12, 12, 8.5), marks: BB_SEAMS + BB_STITCH, mw: 1.1, glint: 'M10 5.2C10.8 4.9 11.6 4.8 12.4 4.8' },
  ],
  pivots: { ball: [12, 12], skin: [12, 12] },
  motion: [
    M.fromX('ball', -6, { stiffness: 160, damping: 13, hit: H.start }),
    M.spin('skin', -220, { stiffness: 60, damping: 11 }),
    M.stretchX('ball', -0.12, { stiffness: 320, damping: 8, delay: 0.12 }),
  ],
  sound: { material: 'wood', pitch: 1000, gain: 0.8 },
})

/* ---------- tennis (racket and ball) ---------- */
const RK = [13.2, 9.6] // head centre
const RK_A = 45
const rk = ([x, y]) => rot([RK[0] + x, RK[1] + y], RK_A, RK[0], RK[1])
const HEAD = 'M' + Array.from({ length: 40 }, (_, i) => rk([5 * Math.cos((i * Math.PI) / 20), 6.3 * Math.sin((i * Math.PI) / 20)]).join(' ')).join('L') + 'Z'
const seg = (a, b) => `M${rk(a).join(' ')}L${rk(b).join(' ')}`
const STRINGS =
  [-2, 0, 2].map((x) => { const h = 6.3 * Math.sqrt(1 - (x / 5) ** 2) - 1.4; return seg([x, -h], [x, h]) }).join('') +
  [-2.6, 0, 2.6].map((y) => { const w = 5 * Math.sqrt(1 - (y / 6.3) ** 2) - 1.3; return seg([-w, y], [w, y]) }).join('')

export const tennis = /*#__PURE__*/ make({
  id: 'tennis',
  name: 'Tennis',
  category: 'sports',
  tags: ['racket', 'ball', 'sport', 'court', 'match'],
  layers: [
    { part: 'tball', shape: circle(5.4, 5.4, 2.2), accent: true },
    { part: 'racket', shape: HEAD, marks: STRINGS, mw: 1, lines: seg([0, 6.6], [0, 13.2]), w: 2.4, glint: `M${rk([-3.9, -1.2]).join(' ')}L${rk([-3, -3.6]).join(' ')}` },
  ],
  pivots: { racket: rk([0, 13]), tball: [5.4, 5.4] },
  motion: [
    M.swing('racket', 16, { stiffness: 170, damping: 8 }),
    M.fromX('tball', 4, { delay: 0.06, stiffness: 130, damping: 10, hit: H.at({ pitch: 1 }) }),
    M.fromY('tball', 3, { delay: 0.06, stiffness: 130, damping: 10 }),
  ],
  sound: { material: 'pop', pitch: 900, gain: 0.8 },
})

/* ---------- volleyball ---------- */
const VB_BASE = ['M12 12C12.2 8.6 14.2 5.8 17.2 5']
const rotPath = (d, deg) => d.replace(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g, (_, x, y) => rot([+x, +y], deg).join(' '))
const VB = [0, 120, 240].map((a) => VB_BASE.map((d) => rotPath(d, a)).join('')).join('')

export const volleyball = /*#__PURE__*/ make({
  id: 'volleyball',
  name: 'Volleyball',
  category: 'sports',
  tags: ['ball', 'beach', 'sport', 'net', 'team'],
  root: 'ball',
  layers: [{ part: 'skin', shape: circle(12, 12, 9.2), line: circle(12, 12, 8.5), marks: VB, mw: 1.3, glint: 'M5.2 14C5 12.8 5.1 11.6 5.5 10.6' }],
  pivots: { ball: [12, 21.2], skin: [12, 12] },
  motion: [
    M.hop('ball', -4.5, { stiffness: 110, damping: 6, hit: H.land(2, 0.35) }),
    M.spin('skin', 120, { stiffness: 50, damping: 9 }),
  ],
  sound: { material: 'pop', pitch: 620, gain: 0.8 },
})

/* ---------- bowling ---------- */
const PIN =
  'M15.6 2.8C17 2.8 17.8 4 17.6 5.6C17.4 7 16.6 7.6 16.6 8.6C16.6 9.8 18.8 11.6 18.8 15C18.8 18.2 17.6 20.2 17 21.2H14.2' +
  'C13.6 20.2 12.4 18.2 12.4 15C12.4 11.6 14.6 9.8 14.6 8.6C14.6 7.6 13.8 7 13.6 5.6C13.4 4 14.2 2.8 15.6 2.8Z'

export const bowling = /*#__PURE__*/ make({
  id: 'bowling',
  name: 'Bowling',
  category: 'sports',
  tags: ['pin', 'strike', 'ball', 'sport', 'alley'],
  layers: [
    { part: 'pin', shape: PIN, marks: 'M14.4 7.5H16.8', mw: 1.1, glint: 'M14.2 15.6C14.2 14.2 14.6 13 15.2 12' },
    { part: 'bball', shape: circle(7.2, 15.8, 5.2), dots: circle(5.8, 13.8, 0.8) + circle(8.4, 13.2, 0.8) + circle(7.4, 15.8, 0.8), glint: 'M3.8 15.4C4 14.2 4.6 13.2 5.4 12.6' },
  ],
  pivots: { pin: [15.6, 21.2], bball: [7.2, 15.8] },
  motion: [
    M.fromX('bball', -5, { stiffness: 140, damping: 12 }),
    M.spin('bball', -200, { stiffness: 140, damping: 12 }),
    M.swing('pin', 14, { stiffness: 160, damping: 5, delay: 0.14, hit: H.ends(3, 0.35) }),
  ],
  sound: { material: 'wood', pitch: 560, gain: 0.85 },
})

/* ---------- golf ---------- */
export const golf = /*#__PURE__*/ make({
  id: 'golf',
  name: 'Golf',
  category: 'sports',
  tags: ['flag', 'hole', 'course', 'sport', 'goal'],
  layers: [
    { lines: 'M10 20V3M3 20.6C6.4 19.4 17.6 19.4 21 20.6', w: 1.6 },
    { part: 'flag', shape: roundedPolygon([[10.6, 3], [18.6, 6.2], [10.6, 9.4]], 0.8), glint: 'M12 5.2L13.2 5.6' },
    { part: 'gball', shape: circle(5.2, 16.8, 1.9), accent: true },
  ],
  pivots: { flag: [10.6, 6.2], gball: [5.2, 16.8] },
  motion: [
    M.fromX('gball', -3, { stiffness: 120, damping: 10, hit: H.at({ pitch: 1 }) }),
    { part: 'flag', prop: 'scaleX', kick: -0.35, stiffness: 260, damping: 4, delay: 0.06 },
    M.swing('flag', 6, { stiffness: 200, damping: 5, delay: 0.06 }),
  ],
  sound: { material: 'click', pitch: 1300, gain: 0.7 },
})

/* ---------- dumbbell ---------- */
export const dumbbell = /*#__PURE__*/ make({
  id: 'dumbbell',
  name: 'Dumbbell',
  category: 'sports',
  tags: ['gym', 'fitness', 'workout', 'strength', 'exercise'],
  root: 'db',
  layers: [
    { shape: roundRect(8, 10.9, 8, 2.2, 0.6), accent: true },
    {
      part: 'weights',
      shape: roundRect(2.4, 9, 2.4, 6, 1) + roundRect(5.2, 6.4, 3.2, 11.2, 1.4) + roundRect(15.6, 6.4, 3.2, 11.2, 1.4) + roundRect(19.2, 9, 2.4, 6, 1),
      glint: 'M6.4 11.6V8.6',
    },
  ],
  pivots: { db: [12, 12] },
  motion: [
    M.hop('db', -4, { stiffness: 80, damping: 7, hit: H.land(2, 0.35) }),
    M.swing('db', 6, { stiffness: 110, damping: 6 }),
  ],
  sound: { material: 'metal', pitch: 420, gain: 0.8 },
})

/* ---------- swim ---------- */
const wavePts = (y0, a, x0 = 2.6, x1 = 21.4, k = 24) =>
  Array.from({ length: k + 1 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / k; return [n(x), n(y0 + a * Math.sin((x - x0) * 0.9))] })
const WATER = poly([...wavePts(15, 0.7), ...wavePts(17.6, 0.7).reverse()]) + 'Z'

export const swim = /*#__PURE__*/ make({
  id: 'swim',
  name: 'Swim',
  category: 'sports',
  tags: ['swimming', 'pool', 'water', 'sport', 'beach'],
  layers: [
    { part: 'swimmer', shape: circle(17.2, 9.4, 2.1), lines: 'M5.2 12.6L9.6 8.4C10.2 7.8 11.1 7.8 11.7 8.4L14.6 11.4', w: 1.9, accent: true },
    { part: 'water', shape: WATER, glint: 'M4.4 16.4L6 15.4' },
    { lines: poly(wavePts(20.6, 0.7, 4, 20, 18)), w: 1.5 },
  ],
  pivots: { swimmer: [12, 12], water: [12, 16.4] },
  motion: [
    M.hop('swimmer', -1.6, { stiffness: 120, damping: 5, hit: H.land(2, 0.35) }),
    M.swing('swimmer', -8, { stiffness: 120, damping: 5 }),
    M.nudge('water', 1, { stiffness: 70, damping: 4 }),
  ],
  sound: { material: 'drip', pitch: 820, gain: 0.75 },
})

/* ---------- skateboard ---------- */
const DECK =
  'M2.6 9.8C2.9 9.5 3.4 9.6 3.6 10C4 10.8 4.8 11.2 5.6 11.2H18.4C19.2 11.2 20 10.8 20.4 10C20.6 9.6 21.1 9.5 21.4 9.8' +
  'C21.6 10 21.6 10.3 21.5 10.6C20.9 12.1 19.6 13 18.4 13H5.6C4.4 13 3.1 12.1 2.5 10.6C2.4 10.3 2.4 10 2.6 9.8Z'

export const skate = /*#__PURE__*/ make({
  id: 'skate',
  name: 'Skate',
  category: 'sports',
  tags: ['skateboard', 'board', 'street', 'trick', 'ride'],
  root: 'board',
  layers: [
    { shape: circle(7, 16, 1.8) + circle(17, 16, 1.8), lines: 'M7 13V14.2M17 13V14.2', w: 1.6, accent: true },
    { part: 'deck', shape: DECK, glint: 'M6 12.1H9' },
  ],
  pivots: { board: [7, 16] },
  motion: [
    M.hop('board', -3.6, { stiffness: 150, damping: 8, hit: H.land(2, 0.35) }),
    { part: 'board', prop: 'rotate', kick: -12, stiffness: 160, damping: 8 },
  ],
  sound: { material: 'latch', pitch: 900, gain: 0.8 },
})

/* ---------- stopwatch ---------- */
export const stopwatch = /*#__PURE__*/ make({
  id: 'stopwatch',
  name: 'Stopwatch',
  category: 'sports',
  tags: ['timer', 'time', 'speed', 'race', 'lap'],
  layers: [
    { part: 'crown', shape: roundRect(10.4, 2.4, 3.2, 2, 0.7), lines: 'M12 4.4V5.4M18 6.8L19.2 5.6', w: 1.6, accent: true },
    { part: 'face', shape: circle(12, 13.4, 8) + circle(12, 13.4, 5.6), rule: 'evenodd', line: circle(12, 13.4, 7.4), glint: 'M5.8 11.6C6.2 10 7.2 8.6 8.6 7.8' },
    { part: 'hand', shape: circle(12, 13.4, 1.1), lines: 'M12 13.4V9.2', w: 1.8, accent: true },
  ],
  pivots: { crown: [12, 4.4], hand: [12, 13.4], face: [12, 13.4] },
  motion: [
    M.hop('crown', 1, { stiffness: 500, damping: 12 }),
    ...[0, 1, 2].map((i) => ({ part: 'hand', prop: 'rotate', from: -40, stiffness: 900, damping: 40, delay: i * 0.18, hit: H.at({ pitch: i === 2 ? 1.25 : 1 }) })),
  ],
  sound: { material: 'click', pitch: 1500, gain: 0.65 },
})

/* ---------- whistle ---------- */
const WHISTLE = 'M4 7.8H14.4A6.2 6.2 0 1 1 8.2 14V12H4C3.3 12 2.8 11.5 2.8 10.8V9C2.8 8.3 3.3 7.8 4 7.8Z'

export const whistle = /*#__PURE__*/ make({
  id: 'whistle',
  name: 'Whistle',
  category: 'sports',
  tags: ['referee', 'coach', 'alert', 'sport', 'call'],
  layers: [
    { part: 'blow', lines: 'M9 5.4L8 3.6M11.6 4.8V2.8M14.2 5.4L15.2 3.6', w: 1.5, hidden: true },
    { part: 'whistle', shape: WHISTLE, dots: roundRect(10.6, 7.2, 2.4, 2.2, 0.5) + circle(14.4, 14, 2.1), glint: 'M10.4 15.6C10.4 14.4 10.8 13.2 11.6 12.4' },
  ],
  pivots: { whistle: [8, 12], blow: [11.6, 5] },
  motion: [
    M.swing('whistle', 4, { stiffness: 900, damping: 7, hit: H.ends(4, 0.4) }),
    M.flash('blow', { delay: 0.04 }),
    M.pop('blow', -0.4, { delay: 0.04, stiffness: 260, damping: 9 }),
  ],
  sound: { material: 'blip', pitch: 1500, gain: 0.55 },
})

/* ---------- chess knight ---------- */
const KNIGHT_PTS = [[8.2, 18.4], [9.6, 14.4], [7.2, 13.6], [5, 12.8], [4.4, 11], [8.6, 5.8], [10.2, 3.2], [11.6, 5], [14.4, 5.4], [17.2, 8.6], [18, 13], [17.4, 18.4]]

export const chessKnight = /*#__PURE__*/ make({
  id: 'chessKnight',
  name: 'Chess knight',
  category: 'sports',
  tags: ['chess', 'strategy', 'game', 'horse', 'move'],
  layers: [
    {
      part: 'knight',
      shape: roundedPolygon(KNIGHT_PTS, 0.9) + roundRect(5.6, 18.4, 12.8, 2.8, 1),
      dots: circle(10.4, 8.6, 0.85),
      marks: 'M14.4 7.8C15.6 9.6 16 11.8 15.8 14.2M6.2 18.4H17.8',
      mw: 1.2,
      glint: 'M7 10.6L8.8 8.2',
    },
  ],
  pivots: { knight: [12, 21.2] },
  motion: [
    M.fromX('knight', -5, { stiffness: 160, damping: 14 }),
    M.fromY('knight', -4, { delay: 0.22, stiffness: 220, damping: 11, hit: H.land(1, 0.5) }),
    { part: 'knight', prop: 'scaleY', kick: -0.12, delay: 0.3, stiffness: 320, damping: 8 },
  ],
  sound: { material: 'wood', pitch: 720, gain: 0.85 },
})

/* ---------- kite ---------- */
export const kite = /*#__PURE__*/ make({
  id: 'kite',
  name: 'Kite',
  category: 'sports',
  tags: ['wind', 'fly', 'play', 'sky', 'freedom'],
  root: 'kite',
  layers: [
    { lines: 'M14.6 15C12.6 17.4 10 16.2 8.2 18.4C6.8 20 5 20.4 3.6 21', w: 1.3 },
    { part: 'sail', shape: roundedPolygon([[14.6, 2.4], [20.2, 7.4], [14.6, 15], [9, 7.4]], 0.9), marks: 'M14.6 3.6V13.8M10.4 7.4H18.8', mw: 1.1, glint: 'M10.8 7L13 4.6' },
  ],
  pivots: { kite: [3.6, 21], sail: [14.6, 8.4] },
  motion: [
    M.swing('kite', 7, { stiffness: 50, damping: 4, hit: H.ends(2, 0.35) }),
    M.swing('sail', -10, { stiffness: 120, damping: 4, delay: 0.06 }),
  ],
  sound: { material: 'air', pitch: 520, gain: 0.75 },
})

/* ---------- race flag (checkered) ---------- */
const RF = 'M5.8 4C8.2 2.8 10.6 2.8 12.8 4S17.4 5.2 19.6 4V12.6C17.4 13.8 15 13.8 12.8 12.6S8.2 11.4 5.8 12.6Z'
const CHECKS = []
for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) if ((i + j) % 2 === 0) CHECKS.push(roundRect(n(5.8 + i * 2.3), n(5.2 + j * 2), 2.3, 2, 0.2))

export const raceFlag = /*#__PURE__*/ make({
  id: 'raceFlag',
  name: 'Race flag',
  category: 'sports',
  tags: ['finish', 'checkered', 'race', 'goal', 'win'],
  layers: [
    { lines: 'M5 3V21.4', w: 1.8 },
    { part: 'flag', shape: RF, dots: CHECKS.join(''), glint: 'M7 4.4L8.6 3.8' },
  ],
  pivots: { flag: [5.8, 8.3] },
  motion: [
    { part: 'flag', prop: 'scaleY', kick: 0.14, stiffness: 240, damping: 4, hit: H.ends(3, 0.3) },
    { part: 'flag', prop: 'scaleX', kick: -0.12, stiffness: 200, damping: 5 },
    M.swing('flag', 5, { stiffness: 160, damping: 5 }),
  ],
  sound: { material: 'paper', pitch: 1000, gain: 0.75 },
})

/* ---------- joystick ---------- */
export const joystick = /*#__PURE__*/ make({
  id: 'joystick',
  name: 'Joystick',
  category: 'sports',
  tags: ['game', 'gaming', 'arcade', 'controller', 'play'],
  layers: [
    { part: 'stick', shape: circle(12, 6.4, 2.9), lines: 'M12 9V14.6', w: 2, accent: true },
    { part: 'btn', shape: roundRect(5.2, 12.6, 3.2, 1.8, 0.8), accent: true },
    { part: 'base', shape: roundRect(3.2, 14.4, 17.6, 6.8, 2.2), dots: circle(7, 17.8, 1) + circle(10.2, 17.8, 1), glint: 'M5 19.6C5 18.6 5.1 17.6 5.6 16.6' },
  ],
  pivots: { stick: [12, 14.6], btn: [6.8, 14.4], base: [12, 21.2] },
  motion: [
    M.swing('stick', 22, { stiffness: 220, damping: 6, hit: H.ends(3, 0.35) }),
    M.hop('btn', 1, { stiffness: 500, damping: 12, delay: 0.1 }),
  ],
  sound: { material: 'blip', pitch: 660, gain: 0.6 },
})

export const setK = [
  bus, train, tram, truck, taxi, scooter, motorcycle, ship, sailboat, helicopter, ufo, parachute,
  fuel, trafficLight, luggage, passport, tent, campfire, lighthouse, castle, bank, store, hospital, school,
  factory, city, bridge, ferrisWheel, island, football, basketball, baseball, tennis, volleyball, bowling, golf,
  dumbbell, swim, skate, stopwatch, whistle, chessKnight, kite, raceFlag, joystick,
]
