/* Set I: weather, sky, landscape, plants and animals. Built with the icon factory (see _make.js). */
import { make, M, H } from './_make.js'
import { circle, ellipse, roundRect, roundedPolygon, sparkle, scaleAbs } from './_kit.js'

const n = (v) => +v.toFixed(2)
/** Rotates a point about (cx, cy). */
const rot = ([x, y], deg, cx = 12, cy = 12) => {
  const a = (deg * Math.PI) / 180
  return [n(cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a)), n(cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a))]
}
/** Short strokes around (cx, cy) from radius r0 to r1 at the given angles (0 = right, -90 = up). */
const rays = (cx, cy, r0, r1, angles) =>
  angles
    .map((deg) => {
      const a = (deg * Math.PI) / 180
      const c = Math.cos(a)
      const s = Math.sin(a)
      return `M${n(cx + c * r0)} ${n(cy + s * r0)}L${n(cx + c * r1)} ${n(cy + s * r1)}`
    })
    .join('')
/**
 * A disc with bites taken out of it: what is left of a circle (cx, cy, r) in front of which other
 * round shapes sit. Each cut is [x, y, radius] (the radius already includes the gap).
 */
const bitten = (cx, cy, r, cuts, steps = 120) => {
  const pts = []
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2
    const dx = Math.cos(a)
    const dy = Math.sin(a)
    let t = r
    for (const [bx, by, br] of cuts) {
      const ox = cx - bx
      const oy = cy - by
      const b = ox * dx + oy * dy
      const c = ox * ox + oy * oy - br * br
      const disc = b * b - c
      if (disc < 0) continue
      const t1 = -b - Math.sqrt(disc)
      if (t1 >= 0 && t1 < t) t = t1
    }
    pts.push(`${n(cx + dx * t)} ${n(cy + dy * t)}`)
  }
  return `M${pts.join('L')}Z`
}
/**
 * The outline of round petals (or lobes) set in a ring: `count` circles of radius r, their centres d from
 * (cx, cy), the first at angle `start`. One closed path, so outlines and glass edges stay clean.
 */
const petals = (cx, cy, count, d, r, start = -90) => {
  const step = (2 * Math.PI) / count
  const a0 = (start * Math.PI) / 180
  const reach = d * Math.cos(step / 2) + Math.sqrt(r * r - (d * Math.sin(step / 2)) ** 2)
  const meet = (k) => [cx + Math.cos(a0 + (k + 0.5) * step) * reach, cy + Math.sin(a0 + (k + 0.5) * step) * reach]
  const pc = (k) => [cx + Math.cos(a0 + k * step) * d, cy + Math.sin(a0 + k * step) * d]
  let [px, py] = meet(-1)
  let out = `M${n(px)} ${n(py)}`
  for (let k = 0; k < count; k++) {
    const [qx, qy] = meet(k)
    const [ox, oy] = pc(k)
    let sweep = Math.atan2(qy - oy, qx - ox) - Math.atan2(py - oy, px - ox)
    while (sweep < 0) sweep += 2 * Math.PI
    out += `A${n(r)} ${n(r)} 0 ${sweep > Math.PI ? 1 : 0} 1 ${n(qx)} ${n(qy)}`
    px = qx
    py = qy
  }
  return out + 'Z'
}
/** A rainbow band: half an annulus (outer R, inner r) over (cx, cy), with round feet. */
const band = (cx, cy, R, r) => {
  const w = n((R - r) / 2)
  if (r <= 0) return `M${n(cx - R)} ${cy}A${R} ${R} 0 0 1 ${n(cx + R)} ${cy}Z`
  return `M${n(cx - R)} ${cy}A${R} ${R} 0 0 1 ${n(cx + R)} ${cy}A${w} ${w} 0 0 1 ${n(cx + r)} ${cy}A${r} ${r} 0 0 0 ${n(cx - r)} ${cy}A${w} ${w} 0 0 1 ${n(cx - R)} ${cy}Z`
}
/** A tiny six-armed snowflake (three strokes). */
const flakeLines = (cx, cy, s) =>
  [90, 30, 150]
    .map((deg) => {
      const a = (deg * Math.PI) / 180
      return `M${n(cx - Math.cos(a) * s)} ${n(cy - Math.sin(a) * s)}L${n(cx + Math.cos(a) * s)} ${n(cy + Math.sin(a) * s)}`
    })
    .join('')

/** Mirrors an absolute path (M L C Q S T H V Z only) left to right about x = c. */
const mirrorX = (d, c = 12) => {
  let cmd = ''
  let axis = 0
  return d.replace(/[A-Za-z]|-?\d*\.?\d+/g, (tk) => {
    if (/[A-Za-z]/.test(tk)) {
      cmd = tk
      axis = 0
      return tk
    }
    const isX = cmd === 'H' || (cmd !== 'V' && axis === 0)
    if (cmd !== 'H' && cmd !== 'V') axis = 1 - axis
    return isX ? String(n(2 * c - +tk)) : tk
  })
}
/** An ellipse turned by `deg` degrees about its centre. */
const tilted = (cx, cy, rx, ry, deg) => {
  const a = (deg * Math.PI) / 180
  const x1 = n(cx - Math.cos(a) * rx)
  const y1 = n(cy - Math.sin(a) * rx)
  const x2 = n(cx + Math.cos(a) * rx)
  const y2 = n(cy + Math.sin(a) * rx)
  return `M${x1} ${y1}A${rx} ${ry} ${deg} 1 0 ${x2} ${y2}A${rx} ${ry} ${deg} 1 0 ${x1} ${y1}Z`
}
/** A point on an ellipse turned by `deg`, at parameter t (degrees). */
const onEllipse = (cx, cy, rx, ry, deg, t) => {
  const a = (deg * Math.PI) / 180
  const u = (t * Math.PI) / 180
  const x = rx * Math.cos(u)
  const y = ry * Math.sin(u)
  return [n(cx + x * Math.cos(a) - y * Math.sin(a)), n(cy + x * Math.sin(a) + y * Math.cos(a))]
}
/** A spiral (open stroke) from radius r0 to r1 over `turns` turns, as smooth quadratic pieces. */
const spiral = (cx, cy, r0, r1, turns, start = 0, steps = 28) => {
  const pts = Array.from({ length: steps + 1 }, (_, i) => {
    const f = i / steps
    const a = ((start + f * turns * 360) * Math.PI) / 180
    const r = r0 + (r1 - r0) * f
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]
  })
  return 'M' + pts.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')
}

/* The cloud of set A, so the weather icons share one look. */
const CLOUD = 'M6.5 17H17.5C20 17 22 15 22 12.5C22 10.1 20.2 8.2 17.9 8C17.3 4.6 14.6 2.5 11.5 2.5C8.6 2.5 6.2 4.4 5.6 7.1C3.5 7.6 2 9.5 2 11.8C2 14.7 4 17 6.5 17Z'
const CLOUD_GLINT = 'M6.4 10.4C6.8 8.6 8.2 7.2 10 6.8'
/** The cloud, smaller and lifted, with room underneath for rain, snow or a bolt. */
const SKY = (d) => scaleAbs(d, 0.8, 12, 2.4)
const HIGH_CLOUD = SKY(CLOUD)
const HIGH_LINE = scaleAbs(HIGH_CLOUD, 0.92, 12, 8.5)
const HIGH_GLINT = SKY(CLOUD_GLINT)

/* ---------- cloud with rain ---------- */
export const cloudRain = /*#__PURE__*/ make({
  id: 'cloudRain',
  name: 'Rain',
  category: 'weather',
  tags: ['weather', 'rain', 'shower', 'wet', 'forecast'],
  layers: [
    { part: 'rain', lines: 'M7.8 16.4L6.6 19.4M12.4 16.4L10.8 20.4M17 16.4L15.8 19.4', w: 1.8 },
    { part: 'cloud', shape: HIGH_CLOUD, line: HIGH_LINE, glint: HIGH_GLINT },
  ],
  pivots: { cloud: [12, 14], rain: [12, 18] },
  motion: [
    M.stretchY('cloud', -0.12, { stiffness: 260, damping: 9 }),
    { part: 'rain', prop: 'y', from: -4, stiffness: 120, damping: 14, hit: H.at({ pitch: 1 }) },
    { part: 'rain', prop: 'opacity', from: -1, stiffness: 70, damping: 14, clamp: [0, 1] },
    { part: 'rain', prop: 'scaleY', from: 0.5, stiffness: 200, damping: 10 },
  ],
  sound: { material: 'drip', pitch: 820, gain: 0.7 },
})

/* ---------- cloud with snow ---------- */
export const cloudSnow = /*#__PURE__*/ make({
  id: 'cloudSnow',
  name: 'Snow',
  category: 'weather',
  tags: ['weather', 'snow', 'winter', 'cold', 'forecast'],
  layers: [
    { part: 'snow', lines: flakeLines(7.4, 18, 1.5) + flakeLines(12, 20.4, 1.5) + flakeLines(16.6, 18, 1.5), w: 1.4 },
    { part: 'cloud', shape: HIGH_CLOUD, line: HIGH_LINE, glint: HIGH_GLINT },
  ],
  pivots: { cloud: [12, 14], snow: [12, 19] },
  motion: [
    M.pop('cloud', -0.08, { stiffness: 200, damping: 9 }),
    { part: 'snow', prop: 'y', from: -4, stiffness: 45, damping: 11, hit: H.at({ pitch: 1 }) },
    { part: 'snow', prop: 'opacity', from: -1, stiffness: 40, damping: 12, clamp: [0, 1] },
    M.nudge('snow', 1.4, { stiffness: 60, damping: 4 }),
  ],
  sound: { material: 'chime', pitch: 1500, gain: 0.5 },
})

/* ---------- sun behind a cloud ---------- */
const SUNNY_CLOUD = scaleAbs(CLOUD, 0.74, 12, 12, 1.6, 3.6)
// the sun keeps a clear gap around the cloud's two bumps
const PEEK_SUN = bitten(8.2, 8.4, 3.4, [[13.3, 13.08, 6.3], [9.68, 15.6, 5.2]])

export const cloudSun = /*#__PURE__*/ make({
  id: 'cloudSun',
  name: 'Partly sunny',
  category: 'weather',
  tags: ['weather', 'cloudy', 'partly', 'forecast', 'day'],
  layers: [
    { part: 'rays', lines: rays(8.2, 8.4, 5, 6.5, [135, 180, 225, 270, 315]), w: 1.8 },
    { part: 'sun', shape: PEEK_SUN, accent: true },
    { part: 'cloud', shape: SUNNY_CLOUD, glint: scaleAbs(CLOUD_GLINT, 0.74, 12, 12, 1.6, 3.6) },
  ],
  pivots: { rays: [8.2, 8.4], sun: [8.2, 8.4], cloud: [14, 19] },
  motion: [
    M.spin('rays', -30, { stiffness: 60, damping: 10 }),
    M.pop('rays', -0.3, { stiffness: 200, damping: 10 }),
    M.pop('sun', -0.35, { stiffness: 240, damping: 9 }),
    M.nudge('cloud', 1.8, { stiffness: 70, damping: 6, hit: H.start }),
  ],
  sound: { material: 'chime', pitch: 1050, gain: 0.55 },
})

/* ---------- storm ---------- */
const STORM_BOLT = roundedPolygon([[11.6, 15.2], [15.2, 15.2], [13.4, 17.6], [15.8, 17.6], [10.4, 22], [11.6, 19.2], [8.8, 19.2]], 0.6)

export const storm = /*#__PURE__*/ make({
  id: 'storm',
  name: 'Storm',
  category: 'weather',
  tags: ['weather', 'thunder', 'lightning', 'bolt', 'forecast'],
  layers: [
    { part: 'bolt', shape: STORM_BOLT, accent: true },
    { part: 'cloud', shape: HIGH_CLOUD, line: HIGH_LINE, glint: HIGH_GLINT },
  ],
  pivots: { cloud: [12, 8], bolt: [12, 15.2] },
  motion: [
    M.swing('cloud', 4, { stiffness: 420, damping: 6 }),
    M.pop('bolt', -0.6, { stiffness: 380, damping: 8, hit: H.start }),
    { part: 'bolt', prop: 'opacity', from: -1, stiffness: 300, damping: 12, clamp: [0, 1] },
    M.nudge('bolt', 1.2, { stiffness: 700, damping: 6 }),
  ],
  sound: { material: 'zap', pitch: 700, gain: 0.8 },
})

/* ---------- wind ---------- */
const GUST =
  'M2.8 9.2H12.4C14 9.2 15.2 8 15.2 6.5C15.2 5 14 3.8 12.6 3.8C11.3 3.8 10.3 4.7 10.1 5.9' +
  'M2.8 13H13.4' +
  'M4.8 16.8H9.4C10.9 16.8 12.1 18 12.1 19.4C12.1 20.8 10.9 21.8 9.6 21.8C8.4 21.8 7.5 21 7.3 20'
const BLOWN_LEAF = 'M16.4 15.4C15.9 11.8 18 9.4 21.6 9.2C21.7 12.9 19.6 15.4 16.4 15.4Z'

export const wind = /*#__PURE__*/ make({
  id: 'wind',
  name: 'Wind',
  category: 'weather',
  tags: ['weather', 'breeze', 'air', 'gust', 'blow'],
  layers: [
    { part: 'gust', lines: GUST, w: 1.8 },
    { part: 'leaf', shape: BLOWN_LEAF, marks: 'M17.2 14.6L19.8 11.6', mw: 1.1, lines: 'M16.4 15.4L15.4 16.4', w: 1.4, glint: 'M17.4 12.8C17.8 11.8 18.6 11 19.6 10.6' },
  ],
  pivots: { gust: [8, 12], leaf: [18.6, 12.4] },
  motion: [
    M.fromX('gust', -4, { stiffness: 70, damping: 11 }),
    { part: 'gust', prop: 'opacity', from: -0.8, stiffness: 50, damping: 12, clamp: [0, 1] },
    M.spin('leaf', -200, { stiffness: 50, damping: 9, hit: H.start }),
    M.fromX('leaf', -7, { stiffness: 60, damping: 10 }),
    M.fromY('leaf', 3, { stiffness: 50, damping: 6 }),
  ],
  sound: { material: 'air', pitch: 520, gain: 0.8 },
})

/* ---------- tornado ---------- */
const TORNADO =
  'M4.6 3.4H19.4C20.6 3.4 21.3 4.6 20.7 5.6C19 8.6 16.8 10.6 15.4 12.8C14 15 14.6 17.6 12.6 20.4' +
  'C12 21.2 10.8 21 10.6 20C10.2 17.8 9.4 15.2 8.4 12.8C7.2 10.4 5.2 8.6 3.4 5.6C2.8 4.6 3.4 3.4 4.6 3.4Z'

export const tornado = /*#__PURE__*/ make({
  id: 'tornado',
  name: 'Tornado',
  category: 'weather',
  tags: ['weather', 'twister', 'storm', 'spin', 'chaos'],
  root: 'tornado',
  layers: [
    {
      part: 'funnel',
      shape: TORNADO,
      line: scaleAbs(TORNADO, 0.92, 12, 12),
      marks: 'M6.8 8C9.6 8.9 14.4 8.9 17.4 8M9.4 12.6C10.8 13.2 12.8 13.2 14.2 12.6M10.8 16.6C11.6 16.9 12.4 16.9 13.2 16.6',
      glint: 'M5.6 5.2C6.6 5.1 7.6 5.1 8.6 5.1',
    },
  ],
  pivots: { tornado: [11.6, 20.8], funnel: [11.6, 20.8] },
  motion: [
    M.swing('tornado', 9, { stiffness: 70, damping: 4, hit: H.ends(3, 0.3) }),
    { part: 'funnel', prop: 'scaleX', kick: 0.35, stiffness: 240, damping: 5 },
    M.nudge('tornado', 1.6, { stiffness: 110, damping: 5, delay: 0.05 }),
  ],
  sound: { material: 'air', pitch: 400, gain: 0.85 },
})

/* ---------- rainbow ---------- */
export const rainbow = /*#__PURE__*/ make({
  id: 'rainbow',
  name: 'Rainbow',
  category: 'weather',
  tags: ['weather', 'hope', 'color', 'pride', 'after rain'],
  root: 'rainbow',
  layers: [
    { part: 'outer', shape: band(12, 16.6, 9.8, 7.6), line: 'M3.3 16.6A8.7 8.7 0 0 1 20.7 16.6', glint: 'M4.6 13.2C4.8 11.6 5.4 10.2 6.4 9' },
    { part: 'middle', shape: band(12, 16.6, 6.6, 4.4), line: 'M6.5 16.6A5.5 5.5 0 0 1 17.5 16.6', accent: true },
    { part: 'inner', shape: band(12, 16.6, 3.4, 1.2), line: 'M9.7 16.6A2.3 2.3 0 0 1 14.3 16.6' },
  ],
  pivots: { rainbow: [12, 17.6], outer: [12, 16.6], middle: [12, 16.6], inner: [12, 16.6] },
  motion: [
    M.pop('inner', -0.6, { stiffness: 260, damping: 10, hit: H.at({ pitch: 1 }) }),
    M.pop('middle', -0.5, { stiffness: 240, damping: 10, delay: 0.06, hit: H.at({ pitch: 1.26 }) }),
    M.pop('outer', -0.4, { stiffness: 220, damping: 10, delay: 0.12, hit: H.at({ pitch: 1.5 }) }),
  ],
  sound: { material: 'chime', pitch: 1000, gain: 0.5 },
})

/* ---------- thermometer ---------- */
const THERMO = 'M9.6 5.2C9.6 3.9 10.7 2.8 12 2.8C13.3 2.8 14.4 3.9 14.4 5.2V13.6A4.4 4.4 0 1 1 9.6 13.6Z'

export const thermometer = /*#__PURE__*/ make({
  id: 'thermometer',
  name: 'Thermometer',
  category: 'weather',
  tags: ['temperature', 'heat', 'fever', 'climate', 'degrees'],
  root: 'thermo',
  layers: [
    { part: 'ticks', lines: 'M16.6 5.4H18.4M16.6 8.2H18.4M16.6 11H18.4', w: 1.5 },
    {
      part: 'tube',
      shape: THERMO,
      line: 'M10.5 5.3C10.5 4.4 11.2 3.7 12 3.7C12.8 3.7 13.5 4.4 13.5 5.3V14.1A3.6 3.6 0 1 1 10.5 14.1Z',
      dots: circle(12, 17.25, 2.1) + roundRect(11.2, 8.4, 1.6, 8, 0.8),
      glint: 'M8.8 16.4C8.9 15.6 9.2 15 9.6 14.6',
    },
  ],
  pivots: { thermo: [12, 17.25], ticks: [17.5, 8] },
  motion: [
    M.stretchY('thermo', 0.12, { stiffness: 240, damping: 8 }),
    M.swing('thermo', 5, { stiffness: 500, damping: 6, hit: H.ends(3, 0.3) }),
    M.fromX('ticks', -1.2, { stiffness: 200, damping: 9 }),
  ],
  sound: { material: 'tin', pitch: 1300, gain: 0.55 },
})

/* ---------- sunrise / sunset ---------- */
const HALF_SUN = 'M7.4 15.8C7 15.8 6.7 15.5 6.75 15.1A5.25 5.25 0 0 1 17.25 15.1C17.3 15.5 17 15.8 16.6 15.8Z'
const HALF_SUN_GLINT = 'M8.8 13.4C9.2 12.4 10 11.6 11 11.2'
const HORIZON = 'M3 18.6H21M7.6 21.4H16.4'
const SUN_RAYS = rays(12, 15.1, 7.2, 9, [180, 225, 315, 0])

export const sunrise = /*#__PURE__*/ make({
  id: 'sunrise',
  name: 'Sunrise',
  category: 'weather',
  tags: ['morning', 'dawn', 'day', 'wake', 'east'],
  layers: [
    { part: 'arrow', lines: 'M12 8.2V3.2M9.8 5.4L12 3.2L14.2 5.4', w: 1.8 },
    { part: 'rays', lines: SUN_RAYS, w: 1.8 },
    { part: 'sun', shape: HALF_SUN, glint: HALF_SUN_GLINT },
    { lines: HORIZON, w: 1.8 },
  ],
  pivots: { sun: [12, 15.8], rays: [12, 15.1], arrow: [12, 5.6] },
  motion: [
    M.fromY('sun', 4, { stiffness: 70, damping: 11 }),
    { part: 'sun', prop: 'opacity', from: -1, stiffness: 60, damping: 14, clamp: [0, 1] },
    M.pop('rays', -0.4, { stiffness: 180, damping: 9, delay: 0.1 }),
    M.fromY('arrow', 3, { stiffness: 160, damping: 8, delay: 0.06, hit: H.at({ pitch: 1 }) }),
    { part: 'arrow', prop: 'opacity', from: -1, stiffness: 60, damping: 14, clamp: [0, 1], delay: 0.06 },
  ],
  sound: { material: 'chime', pitch: 940, gain: 0.55 },
})

export const sunset = /*#__PURE__*/ make({
  id: 'sunset',
  name: 'Sunset',
  category: 'weather',
  tags: ['evening', 'dusk', 'night', 'west', 'golden hour'],
  layers: [
    { part: 'arrow', lines: 'M12 3.2V8.2M9.8 6L12 8.2L14.2 6', w: 1.8 },
    { part: 'rays', lines: SUN_RAYS, w: 1.8 },
    { part: 'sun', shape: HALF_SUN, glint: HALF_SUN_GLINT },
    { lines: HORIZON, w: 1.8 },
  ],
  pivots: { sun: [12, 15.8], rays: [12, 15.1], arrow: [12, 5.6] },
  motion: [
    M.fromY('sun', -3.5, { stiffness: 50, damping: 9 }),
    M.spin('rays', 25, { stiffness: 50, damping: 9 }),
    M.fromY('arrow', -3, { stiffness: 120, damping: 9, hit: H.at({ pitch: 1 }) }),
    { part: 'arrow', prop: 'opacity', from: -1, stiffness: 50, damping: 14, clamp: [0, 1] },
    M.stretchY('sun', 0.15, { stiffness: 160, damping: 7, delay: 0.1, hit: H.land(1, 0.3) }),
  ],
  sound: { material: 'air', pitch: 460, gain: 0.7 },
})

/* ---------- mountain ---------- */
const PEAKS = [[2.4, 20], [8.6, 10.6], [11.4, 14.6], [15.4, 5.2], [21.6, 20]]
const MOUNTAIN = roundedPolygon(PEAKS, 1.2)

export const mountain = /*#__PURE__*/ make({
  id: 'mountain',
  name: 'Mountain',
  category: 'nature',
  tags: ['landscape', 'peak', 'hike', 'summit', 'outdoor', 'goal'],
  layers: [
    {
      part: 'mount',
      shape: MOUNTAIN,
      line: roundedPolygon(PEAKS.map(([x, y]) => [n(12 + (x - 12) * 0.92), n(13 + (y - 13) * 0.92)]), 1.1),
      marks: 'M13.5 10.6L14.8 11.8L16.1 10.6L17.3 11.6',
      mw: 1.4,
      glint: 'M6.2 15.4L8 12.6',
    },
  ],
  pivots: { mount: [12, 20] },
  motion: [
    M.stretchY('mount', -0.28, { stiffness: 180, damping: 9, hit: H.start }),
    M.stretchX('mount', 0.08, { stiffness: 200, damping: 8 }),
  ],
  sound: { material: 'thud', pitch: 320, gain: 0.9 },
})

/* ---------- tree ---------- */
const CROWN =
  'M12 2.6C15.4 2.6 17.8 5 17.9 8.1C19.6 9 20.6 10.6 20.6 12.5C20.6 15.4 18.3 17.4 15.4 17.4H8.6' +
  'C5.7 17.4 3.4 15.4 3.4 12.5C3.4 10.6 4.4 9 6.1 8.1C6.2 5 8.6 2.6 12 2.6Z'

export const tree = /*#__PURE__*/ make({
  id: 'tree',
  name: 'Tree',
  category: 'nature',
  tags: ['nature', 'park', 'forest', 'eco', 'growth'],
  root: 'tree',
  layers: [
    { lines: 'M12 17V21.4', w: 2.2 },
    { part: 'crown', shape: CROWN, line: scaleAbs(CROWN, 0.92, 12, 10), marks: 'M12 17.6V12.8M12 15L14.4 12.8', glint: 'M6.2 11.6C6.6 10.4 7.4 9.5 8.4 9' },
  ],
  pivots: { tree: [12, 21.4], crown: [12, 17.4] },
  motion: [
    M.swing('tree', 7, { stiffness: 80, damping: 5, hit: H.ends(2, 0.3) }),
    M.swing('crown', -5, { stiffness: 140, damping: 5, delay: 0.06 }),
  ],
  sound: { material: 'paper', pitch: 700, gain: 0.75 },
})

/* ---------- pine ---------- */
const PINE_PTS = [[12, 2.4], [16.6, 8.4], [14.8, 8.4], [18.8, 13.4], [16.8, 13.4], [20.2, 18.2], [3.8, 18.2], [7.2, 13.4], [5.2, 13.4], [9.2, 8.4], [7.4, 8.4]]

export const pine = /*#__PURE__*/ make({
  id: 'pine',
  name: 'Pine',
  category: 'nature',
  tags: ['tree', 'forest', 'christmas', 'evergreen', 'woods'],
  root: 'pine',
  layers: [
    { lines: 'M12 18.2V21.6', w: 2.4 },
    {
      part: 'tiers',
      shape: roundedPolygon(PINE_PTS, 0.7),
      line: roundedPolygon(PINE_PTS.map(([x, y]) => [n(12 + (x - 12) * 0.92), n(11 + (y - 11) * 0.92)]), 0.6),
      glint: 'M7.2 16.4L8.6 15',
    },
  ],
  pivots: { pine: [12, 21.6], tiers: [12, 18.2] },
  motion: [
    M.swing('pine', -6, { stiffness: 90, damping: 5, hit: H.ends(2, 0.3) }),
    M.stretchY('tiers', 0.12, { stiffness: 220, damping: 7 }),
  ],
  sound: { material: 'pluck', pitch: 560, gain: 0.75 },
})

/* ---------- cactus ---------- */
const CACTUS =
  'M9.6 5.4A2.4 2.4 0 0 1 14.4 5.4V11.4H16.8V7.4A1.3 1.3 0 0 1 19.4 7.4V10.4C19.4 11.9 18.3 13 16.8 13H14.4V17' +
  'C14.4 17.7 13.9 18.2 13.2 18.2H10.8C10.1 18.2 9.6 17.7 9.6 17V14.6H7.2C5.7 14.6 4.6 13.5 4.6 12V9.2A1.3 1.3 0 0 1 7.2 9.2V12H9.6Z'
const POT = roundedPolygon([[7.4, 18.9], [16.6, 18.9], [15.6, 21.8], [8.4, 21.8]], 0.6)

export const cactus = /*#__PURE__*/ make({
  id: 'cactus',
  name: 'Cactus',
  category: 'nature',
  tags: ['plant', 'desert', 'succulent', 'dry', 'prickly'],
  layers: [
    { shape: POT, accent: true },
    { part: 'cactus', shape: CACTUS, marks: 'M12 6.4V15.4', mw: 1.3, glint: 'M10.8 10.6C10.7 9 10.8 7.4 11 6' },
  ],
  pivots: { cactus: [12, 18.4] },
  motion: [
    M.swing('cactus', 9, { stiffness: 150, damping: 6, hit: H.ends(2, 0.3) }),
    M.stretchY('cactus', -0.12, { stiffness: 280, damping: 8 }),
  ],
  sound: { material: 'pop', pitch: 760, gain: 0.7 },
})

/* ---------- flower ---------- */
const HEAD_C = [12, 8.4]
const PETALS = petals(12, 8.4, 5, 3.3, 2.6)

export const flower = /*#__PURE__*/ make({
  id: 'flower',
  name: 'Flower',
  category: 'nature',
  tags: ['plant', 'bloom', 'spring', 'garden', 'nature'],
  root: 'flower',
  layers: [
    { lines: 'M12 13.4V21.4', w: 2 },
    { part: 'leaf', shape: 'M11.6 18.6C11.6 16.2 9.8 14.8 7 14.8C7 17.2 8.8 18.6 11.6 18.6Z', accent: true },
    { part: 'head', shape: PETALS, dots: circle(12, 8.4, 1.5), glint: 'M7.2 7.6C7.4 6.8 7.8 6.2 8.4 5.9' },
  ],
  pivots: { flower: [12, 21.4], head: HEAD_C, leaf: [11.6, 18.6] },
  motion: [
    M.pop('head', -0.5, { stiffness: 200, damping: 9, hit: H.start }),
    M.spin('head', -50, { stiffness: 80, damping: 9 }),
    M.swing('flower', 5, { stiffness: 90, damping: 5 }),
    M.swing('leaf', 18, { stiffness: 160, damping: 6, delay: 0.05 }),
  ],
  sound: { material: 'pop', pitch: 900, gain: 0.7 },
})

/* ---------- sprout ---------- */
const SPROUT_LEAVES = 'M11.8 12.6C11.8 9 9.4 6.6 5 6.6C5 10.2 7.4 12.6 11.8 12.6Z' + 'M12.2 10.6C12.2 6.8 14.8 4.2 19.2 4.2C19.2 8 16.6 10.6 12.2 10.6Z'
const SOIL = 'M5.6 21.6C4.9 21.6 4.5 21 4.8 20.4C5.8 18.8 8.6 17.8 12 17.8C15.4 17.8 18.2 18.8 19.2 20.4C19.5 21 19.1 21.6 18.4 21.6Z'

export const sprout = /*#__PURE__*/ make({
  id: 'sprout',
  name: 'Sprout',
  category: 'nature',
  tags: ['plant', 'grow', 'seedling', 'start', 'eco'],
  layers: [
    { shape: SOIL, accent: true },
    { part: 'sprout', lines: 'M12 17.8V10.8', w: 2, shape: SPROUT_LEAVES, marks: 'M10.4 11.2L7.6 8.8M13.8 9.2L16.6 6.6', mw: 1.2, glint: 'M6.6 8.6C7.4 8.6 8.2 8.9 8.8 9.3' },
  ],
  pivots: { sprout: [12, 17.8] },
  motion: [
    M.stretchY('sprout', -0.65, { stiffness: 140, damping: 9, hit: H.start }),
    M.stretchX('sprout', -0.4, { stiffness: 170, damping: 8, delay: 0.06 }),
    M.swing('sprout', 6, { stiffness: 100, damping: 5, delay: 0.1 }),
  ],
  sound: { material: 'pluck', pitch: 700, gain: 0.7 },
})

/* ---------- mushroom ---------- */
const CAP = 'M3 12.2C3 7 7 3.2 12 3.2C17 3.2 21 7 21 12.2C21 13 20.4 13.6 19.6 13.6H4.4C3.6 13.6 3 13 3 12.2Z'
const STALK = 'M9.4 14.8H14.6L15.2 19.4C15.4 20.6 14.5 21.6 13.3 21.6H10.7C9.5 21.6 8.6 20.6 8.8 19.4Z'

export const mushroom = /*#__PURE__*/ make({
  id: 'mushroom',
  name: 'Mushroom',
  category: 'nature',
  tags: ['fungi', 'forest', 'toadstool', 'power up', 'grow'],
  root: 'shroom',
  layers: [
    { part: 'stalk', shape: STALK, accent: true },
    {
      part: 'cap',
      shape: CAP,
      line: scaleAbs(CAP, 0.92, 12, 9),
      dots: circle(8.2, 9, 1.5) + circle(13.2, 6.6, 1.2) + circle(16, 10.4, 1.3),
      glint: 'M5.4 10.4C5.8 8.4 7 6.8 8.6 5.8',
    },
  ],
  pivots: { shroom: [12, 21.6], cap: [12, 13.6], stalk: [12, 21.6] },
  motion: [
    M.stretchY('stalk', -0.3, { stiffness: 260, damping: 8 }),
    M.hop('cap', -2.6, { stiffness: 220, damping: 8, hit: H.land(2, 0.3) }),
    M.stretchX('cap', 0.14, { stiffness: 260, damping: 7, delay: 0.04 }),
  ],
  sound: { material: 'bubble', pitch: 560, gain: 0.8 },
})

/* ---------- clover ---------- */
/** A heart-shaped leaf drawn with its tip at the origin and its lobes up (towards -y). */
const HEART_LEAF = 'M0 0C-1.9 -1 -3.3 -2.5 -3.3 -4.2C-3.3 -5.5 -2.4 -6.3 -1.3 -6.3C-0.7 -6.3 -0.2 -5.9 0 -5.3C0.2 -5.9 0.7 -6.3 1.3 -6.3C2.4 -6.3 3.3 -5.5 3.3 -4.2C3.3 -2.5 1.9 -1 0 0Z'
/** Moves the absolute path d (M L C Q Z) so its origin sits at (x, y), turned by deg. */
const place = (d, x, y, deg) => {
  const a = (deg * Math.PI) / 180
  const c = Math.cos(a)
  const s = Math.sin(a)
  return d.replace(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g, (_, px, py) => `${n(x + px * c - py * s)} ${n(y + px * s + py * c)}`)
}
const CLOVER_C = [12, 10]
const CLOVER = [-135, -45, 45, 135]
  .map((phi) => {
    const r = (phi * Math.PI) / 180
    return place(HEART_LEAF, CLOVER_C[0] + Math.cos(r) * 0.7, CLOVER_C[1] + Math.sin(r) * 0.7, phi + 90)
  })
  .join('')

export const clover = /*#__PURE__*/ make({
  id: 'clover',
  name: 'Clover',
  category: 'nature',
  tags: ['luck', 'lucky', 'four leaf', 'irish', 'chance'],
  root: 'clover',
  layers: [
    { lines: 'M12 12.8C12.1 15.6 11.4 18.8 9 21.4', w: 1.8 },
    {
      part: 'leaves',
      shape: CLOVER,
      glint: 'M6.6 7.4C6.8 6.6 7.2 6 7.8 5.7',
    },
  ],
  pivots: { clover: [9, 21.4], leaves: CLOVER_C },
  motion: [
    M.spin('leaves', -90, { stiffness: 70, damping: 9, hit: H.start }),
    M.pop('leaves', -0.3, { stiffness: 220, damping: 9 }),
    M.swing('clover', 6, { stiffness: 110, damping: 5, delay: 0.05 }),
  ],
  sound: { material: 'pluck', pitch: 880, gain: 0.65 },
})

/* ---------- wave ---------- */
const WAVE =
  'M3.2 21C2.7 21 2.4 20.6 2.4 20.2V18.4C2.4 17.9 2.8 17.5 3.3 17.5C6.4 17.4 7.6 14.4 8.8 11.4C10.3 7.6 12.8 4.8 16.6 4.8' +
  'C19.4 4.8 21.4 6.6 21.4 9C21.4 10.3 20.5 11.1 19.4 11C18.8 11 18.4 10.5 17.7 10.5C16.2 10.5 15.2 11.7 15.2 13.3' +
  'C15.2 15.7 17.4 17.3 20.6 17.4C21.1 17.4 21.6 17.8 21.6 18.4V20.2C21.6 20.6 21.3 21 20.8 21Z'

export const wave = /*#__PURE__*/ make({
  id: 'wave',
  name: 'Wave',
  category: 'nature',
  tags: ['ocean', 'sea', 'surf', 'water', 'beach', 'tide'],
  root: 'wave',
  layers: [
    {
      part: 'water',
      shape: WAVE,
      line: scaleAbs(WAVE, 0.92, 12, 13),
      marks: 'M5.6 17.6C7.6 16.6 8.6 14.6 9.6 12.4',
      mw: 1.3,
      glint: 'M11.4 8.6C12.4 7.2 13.6 6.4 15 6.1',
    },
  ],
  pivots: { wave: [3, 21], water: [12, 21] },
  motion: [
    M.fromX('wave', -3, { stiffness: 70, damping: 9 }),
    M.swing('water', 7, { stiffness: 110, damping: 5, hit: H.ends(2, 0.3) }),
    M.stretchY('water', 0.12, { stiffness: 150, damping: 6 }),
  ],
  sound: { material: 'drop', pitch: 380, gain: 0.85 },
})

/* ---------- volcano ---------- */
const VOLCANO = roundedPolygon([[2.4, 21], [8.6, 10.2], [10.4, 11.4], [12, 10], [13.6, 11.4], [15.4, 10.2], [21.6, 21]], 1)
const SMOKE = circle(12, 6, 2) + circle(8.2, 4.4, 1.3) + circle(15.8, 3.8, 1.5)

export const volcano = /*#__PURE__*/ make({
  id: 'volcano',
  name: 'Volcano',
  category: 'nature',
  tags: ['eruption', 'lava', 'mountain', 'hot', 'island'],
  layers: [
    { part: 'smoke', shape: SMOKE, accent: true },
    {
      part: 'cone',
      shape: VOLCANO,
      line: roundedPolygon([[3.6, 20.2], [8.9, 11.2], [10.4, 12.2], [12, 10.9], [13.6, 12.2], [15.1, 11.2], [20.4, 20.2]], 0.9),
      marks: 'M8.6 15.4C9.8 16.2 10.6 14.2 12 15.2C13.4 16.2 14.2 14.2 15.4 15.4',
      mw: 1.4,
      glint: 'M6.4 16.8L8.2 13.8',
    },
  ],
  pivots: { cone: [12, 21], smoke: [12, 8] },
  motion: [
    M.nudge('cone', 0.8, { stiffness: 900, damping: 6 }),
    M.fromY('smoke', 4, { stiffness: 50, damping: 10, hit: H.start }),
    M.pop('smoke', -0.7, { stiffness: 120, damping: 9 }),
    { part: 'smoke', prop: 'opacity', from: -1, stiffness: 50, damping: 12, clamp: [0, 1] },
  ],
  sound: { material: 'rocket', pitch: 360, gain: 0.8 },
})

/* ---------- planet ---------- */
const P_C = [12, 11.6]
const P_R = 5.6
const RING = { rx: 10, ry: 2.6, tilt: -20 }
/** One side of the planet, cut by a straight band where the ring crosses in front. */
const planetPiece = (off, upper) => {
  const t = (RING.tilt * Math.PI) / 180
  const u = [Math.cos(t), Math.sin(t)]
  const nv = [-Math.sin(t), Math.cos(t)]
  const h = Math.sqrt(P_R * P_R - off * off)
  const L = [n(P_C[0] + nv[0] * off - u[0] * h), n(P_C[1] + nv[1] * off - u[1] * h)]
  const R = [n(P_C[0] + nv[0] * off + u[0] * h), n(P_C[1] + nv[1] * off + u[1] * h)]
  return upper ? `M${L[0]} ${L[1]}A${P_R} ${P_R} 0 1 1 ${R[0]} ${R[1]}Z` : `M${R[0]} ${R[1]}A${P_R} ${P_R} 0 0 1 ${L[0]} ${L[1]}Z`
}
const PLANET = planetPiece(1.01, true) + planetPiece(3.81, false)
const ringAt = (t) => onEllipse(P_C[0], P_C[1], RING.rx, RING.ry, RING.tilt, t)
const RING_PATH = (() => {
  const a = `A${RING.rx} ${RING.ry} ${RING.tilt} 0 1 `
  const p = [ringAt(-47.7), ringAt(0), ringAt(180), ringAt(227.7)]
  return `M${p[0].join(' ')}${a}${p[1].join(' ')}${a}${p[2].join(' ')}${a}${p[3].join(' ')}`
})()

export const planet = /*#__PURE__*/ make({
  id: 'planet',
  name: 'Planet',
  category: 'nature',
  tags: ['space', 'saturn', 'orbit', 'astronomy', 'world'],
  root: 'planet',
  layers: [
    { part: 'globe', shape: PLANET, glint: 'M7.8 10C8.1 8.6 9 7.4 10.2 6.8' },
    { part: 'ring', lines: RING_PATH, w: 1.6 },
  ],
  pivots: { planet: P_C, ring: P_C, globe: P_C },
  motion: [
    M.swing('planet', -12, { stiffness: 60, damping: 6, hit: H.ends(2, 0.35) }),
    M.stretchY('ring', 0.25, { stiffness: 140, damping: 7 }),
    M.pop('globe', 0.08, { stiffness: 220, damping: 8 }),
  ],
  sound: { material: 'chime', pitch: 620, gain: 0.55 },
})

/* ---------- comet ---------- */
const COMET = (() => {
  const C = [8.2, 15.8]
  const r = 3.8
  const T = [16.2, 7.8]
  const d = Math.hypot(T[0] - C[0], T[1] - C[1])
  const base = Math.atan2(T[1] - C[1], T[0] - C[0])
  const al = Math.acos(r / d)
  const P1 = [C[0] + Math.cos(base + al) * r, C[1] + Math.sin(base + al) * r]
  const P2 = [C[0] + Math.cos(base - al) * r, C[1] + Math.sin(base - al) * r]
  const near = (P, k) => [T[0] + (P[0] - T[0]) * k, T[1] + (P[1] - T[1]) * k]
  const k = 0.9 / Math.hypot(P1[0] - T[0], P1[1] - T[1])
  const A1 = near(P1, k)
  const A2 = near(P2, k)
  const f = (p) => `${n(p[0])} ${n(p[1])}`
  return `M${f(P1)}L${f(A1)}Q${f(T)} ${f(A2)}L${f(P2)}A${r} ${r} 0 1 0 ${f(P1)}Z`
})()

export const comet = /*#__PURE__*/ make({
  id: 'comet',
  name: 'Comet',
  category: 'nature',
  tags: ['space', 'shooting star', 'wish', 'fast', 'meteor'],
  root: 'comet',
  layers: [
    { part: 'trail', lines: 'M14.4 15.8L20.4 9.8M6.2 9.6L12.2 3.6M17 5L19.6 2.4', w: 1.8 },
    { part: 'head', shape: COMET, glint: 'M5.6 15.2C5.8 14.2 6.4 13.4 7.2 13' },
  ],
  pivots: { comet: [8.2, 15.8], trail: [13, 9], head: [8.2, 15.8] },
  motion: [
    M.fromX('comet', 7, { stiffness: 90, damping: 11, hit: H.start }),
    M.fromY('comet', -7, { stiffness: 90, damping: 11 }),
    { part: 'trail', prop: 'opacity', from: -0.8, stiffness: 50, damping: 12, clamp: [0, 1] },
    M.pop('head', 0.15, { stiffness: 260, damping: 8, delay: 0.12, hit: H.land(1, 0.3) }),
  ],
  sound: { material: 'air', pitch: 900, gain: 0.75 },
})

/* ---------- telescope ---------- */
const scope = (pts) => pts.map((p) => rot(p, -28, 12, 10.4))
const TUBE = roundedPolygon(scope([[5, 8.6], [16.8, 7.4], [16.8, 13.4], [5, 12.2]]), 0.7)
const LENS = roundedPolygon(scope([[17.8, 6.6], [20.2, 6.4], [20.2, 14.4], [17.8, 14.2]]), 0.6)
const EYEPIECE = roundedPolygon(scope([[2.4, 9.2], [4, 9.2], [4, 11.6], [2.4, 11.6]]), 0.4)

export const telescope = /*#__PURE__*/ make({
  id: 'telescope',
  name: 'Telescope',
  category: 'nature',
  tags: ['astronomy', 'stars', 'explore', 'discover', 'vision'],
  layers: [
    { lines: 'M11.6 14.6L7.4 21.4M12.4 14.6L16.4 21.4M12 14.6V21', w: 1.7 },
    { part: 'star', shape: sparkle(4.8, 4.4, 2.2), accent: true, hidden: true },
    { part: 'scope', shape: LENS + EYEPIECE, accent: true },
    { part: 'tube', shape: TUBE, glint: 'M7.6 11.6L10.6 9.8' },
  ],
  pivots: { scope: [12, 12.4], tube: [12, 12.4], star: [4.8, 4.4] },
  motion: [
    M.swing('scope', -10, { stiffness: 80, damping: 7 }),
    M.swing('tube', -10, { stiffness: 80, damping: 7, hit: H.at({ pitch: 1 }) }),
    M.flash('star', { delay: 0.2 }),
    M.pop('star', -0.7, { delay: 0.2, stiffness: 240, hit: H.at({ pitch: 1.6, gain: 0.5 }) }),
  ],
  sound: { material: 'ratchet', pitch: 900, gain: 0.6 },
})

/* ---------- cat ---------- */
const CAT_HEAD =
  'M7.4 8.6C7.4 7.4 7.7 6.4 8.1 5.6L8.4 3.1C8.5 2.5 9.1 2.3 9.5 2.6L11.2 4.4C11.5 4.3 11.7 4.3 12 4.3C12.3 4.3 12.5 4.3 12.8 4.4' +
  'L14.5 2.6C14.9 2.3 15.5 2.5 15.6 3.1L15.9 5.6C16.3 6.4 16.6 7.4 16.6 8.6C16.6 11.2 14.6 12.8 12 12.8C9.4 12.8 7.4 11.2 7.4 8.6Z'
const CAT_BODY = 'M9.6 13.8H14.4C16.3 15 17.4 17 17.4 19.4C17.4 20.6 16.6 21.4 15.4 21.4H8.6C7.4 21.4 6.6 20.6 6.6 19.4C6.6 17 7.7 15 9.6 13.8Z'

export const cat = /*#__PURE__*/ make({
  id: 'cat',
  name: 'Cat',
  category: 'nature',
  tags: ['pet', 'kitty', 'animal', 'meow', 'cute'],
  layers: [
    { part: 'tail', lines: 'M7 20.4C4.6 20.4 3.2 18.8 3.4 16.8C3.5 15.6 4.1 14.8 4.9 14.3', w: 2 },
    { part: 'body', shape: CAT_BODY, marks: 'M12 17.8V21.6', mw: 1.3 },
    {
      part: 'head',
      shape: CAT_HEAD,
      dots: ellipse(10.1, 8.5, 0.8, 1) + ellipse(13.9, 8.5, 0.8, 1) + 'M11.2 10.4H12.8L12 11.2Z',
      glint: 'M8.6 8C8.8 7 9.4 6.2 10.2 5.8',
    },
  ],
  pivots: { tail: [7, 20.4], head: [12, 12.6], body: [12, 21.4] },
  motion: [
    M.swing('tail', 26, { stiffness: 150, damping: 5, hit: H.ends(2, 0.3) }),
    M.swing('head', -8, { stiffness: 200, damping: 6, delay: 0.08 }),
    M.stretchY('body', 0.06, { stiffness: 200, damping: 8 }),
  ],
  sound: { material: 'pluck', pitch: 900, gain: 0.6 },
})

/* ---------- dog ---------- */
const DOG_HEAD = 'M12 4.6C15.6 4.6 17.8 7.2 17.8 10.6V13.8C17.8 17.6 15.2 20.4 12 20.4C8.8 20.4 6.2 17.6 6.2 13.8V10.6C6.2 7.2 8.4 4.6 12 4.6Z'
const DOG_EAR = 'M5.4 6.2C3.6 6 2.4 7.4 2.4 9.4V12.6C2.4 13.8 3.8 14.4 4.6 13.4L5.4 12.4Z'

export const dog = /*#__PURE__*/ make({
  id: 'dog',
  name: 'Dog',
  category: 'nature',
  tags: ['pet', 'puppy', 'animal', 'woof', 'friend'],
  root: 'dog',
  layers: [
    { part: 'earL', shape: DOG_EAR, accent: true },
    { part: 'earR', shape: mirrorX(DOG_EAR), accent: true },
    {
      part: 'head',
      shape: DOG_HEAD,
      dots: circle(9.6, 11, 1) + circle(14.4, 11, 1) + ellipse(12, 14.4, 1.6, 1.1),
      marks: 'M12 15.4V16.6M10.6 17.4C11.3 17.8 11.8 17.4 12 16.6C12.2 17.4 12.7 17.8 13.4 17.4',
      mw: 1.2,
      glint: 'M7.8 10.4C8 8.6 8.8 7.2 10 6.4',
    },
  ],
  pivots: { dog: [12, 20.4], earL: [5, 6.8], earR: [19, 6.8], head: [12, 20.4] },
  motion: [
    M.swing('dog', 9, { stiffness: 320, damping: 5, hit: H.ends(3, 0.3) }),
    M.swing('earL', 22, { stiffness: 200, damping: 5, delay: 0.04 }),
    M.swing('earR', -22, { stiffness: 200, damping: 5, delay: 0.04 }),
    M.hop('dog', -1.6, { stiffness: 220, damping: 8 }),
  ],
  sound: { material: 'wood', pitch: 620, gain: 0.75 },
})

/* ---------- bird ---------- */
const BIRD =
  'M2.6 9.8C4.2 10.4 5.4 10 6.2 8.8C7.4 6.6 9.6 5.2 12.2 5.2C15.8 5.2 18.4 8 18.4 11.6C18.4 15.6 15.4 18.4 11.6 18.4' +
  'C8.2 18.4 5.4 16.4 4.8 13.4C3.6 12.8 2.8 11.6 2.6 9.8Z'

export const bird = /*#__PURE__*/ make({
  id: 'bird',
  name: 'Bird',
  category: 'nature',
  tags: ['animal', 'tweet', 'fly', 'spring', 'song'],
  root: 'bird',
  layers: [
    { lines: 'M10.4 18.4V21M13.6 18.2V21M9.4 21H11.4M12.6 21H14.6', w: 1.4 },
    { part: 'beak', shape: 'M18.2 9.4L21.2 10.6C21.6 10.8 21.6 11.2 21.2 11.4L18.3 12.6Z', accent: true },
    {
      part: 'body',
      shape: BIRD,
      dots: circle(15, 9.8, 1.1),
      marks: 'M7.8 12C8.6 14.6 10.8 15.8 13.4 15.2',
      mw: 1.4,
      glint: 'M8 8.6C8.8 7.6 9.8 7 11 6.8',
    },
  ],
  pivots: { bird: [12, 21], body: [12, 18.4], beak: [18.2, 11] },
  motion: [
    M.hop('bird', -3.4, { stiffness: 200, damping: 9, hit: H.land(2, 0.3) }),
    M.stretchY('body', 0.12, { stiffness: 280, damping: 8 }),
    M.swing('body', -8, { stiffness: 160, damping: 6, delay: 0.05 }),
    M.pop('beak', 0.3, { stiffness: 400, damping: 6, delay: 0.1 }),
  ],
  sound: { material: 'pluck', pitch: 1300, gain: 0.6 },
})

/* ---------- rabbit ---------- */
export const rabbit = /*#__PURE__*/ make({
  id: 'rabbit',
  name: 'Rabbit',
  category: 'nature',
  tags: ['bunny', 'easter', 'animal', 'hop', 'fast'],
  root: 'bunny',
  layers: [
    { part: 'earL', shape: tilted(9.4, 5.8, 4.2, 1.9, 80), dots: tilted(9.5, 6.3, 2.6, 0.6, 80) },
    { part: 'earR', shape: tilted(14.6, 5.8, 4.2, 1.9, 100), dots: tilted(14.5, 6.3, 2.6, 0.6, 100) },
    {
      part: 'head',
      shape: ellipse(12, 15.4, 6.2, 5.6),
      dots: circle(9.6, 14.6, 1) + circle(14.4, 14.6, 1) + 'M11 16.6H13L12 17.6Z',
      glint: 'M7.4 13.8C7.8 12.6 8.6 11.6 9.6 11',
    },
  ],
  pivots: { bunny: [12, 21], earL: [9.6, 10.2], earR: [14.4, 10.2], head: [12, 21] },
  motion: [
    M.hop('bunny', -3.6, { stiffness: 170, damping: 8, hit: H.land(2, 0.3) }),
    M.stretchY('head', -0.1, { stiffness: 260, damping: 8 }),
    M.swing('earR', 24, { stiffness: 150, damping: 5, delay: 0.06 }),
    M.swing('earL', -8, { stiffness: 200, damping: 6, delay: 0.06 }),
  ],
  sound: { material: 'pop', pitch: 620, gain: 0.75 },
})

/* ---------- turtle ---------- */
const SHELL = 'M6.2 15.2C6.2 10.8 9.2 7.4 13.2 7.4C17.2 7.4 20.4 10.8 20.4 15.2C20.4 15.8 20 16.2 19.4 16.2H7.2C6.6 16.2 6.2 15.8 6.2 15.2Z'

export const turtle = /*#__PURE__*/ make({
  id: 'turtle',
  name: 'Turtle',
  category: 'nature',
  tags: ['slow', 'tortoise', 'animal', 'shell', 'patience'],
  layers: [
    { part: 'head', shape: 'M5.5 15.6C3.6 15.6 2.3 14.4 2.3 12.8C2.3 11.4 3.4 10.4 4.8 10.4C6.2 10.4 7 11.4 7 12.8V15.6Z', dots: circle(4.2, 12.4, 0.8) },
    { part: 'feet', shape: roundRect(7.8, 16.8, 2.8, 3.6, 1.3) + roundRect(15.4, 16.8, 2.8, 3.6, 1.3), accent: true },
    {
      part: 'shell',
      shape: SHELL,
      marks: 'M7.6 13.6H19M10.8 13.6L11.6 9.4M15.8 13.6L15 9.4',
      mw: 1.3,
      glint: 'M8.4 12.2C8.8 10.8 9.8 9.6 11 9',
    },
  ],
  pivots: { head: [7, 13.6], shell: [13.3, 16.2], feet: [13, 17] },
  motion: [
    M.fromX('head', 3, { stiffness: 90, damping: 10, delay: 0.1, hit: H.at({ pitch: 1 }) }),
    { part: 'head', prop: 'opacity', from: -1, stiffness: 120, damping: 14, clamp: [0, 1], delay: 0.1 },
    M.hop('shell', -1.6, { stiffness: 220, damping: 8, hit: H.land(1, 0.3) }),
    M.stretchY('feet', -0.3, { stiffness: 260, damping: 8 }),
  ],
  sound: { material: 'thud', pitch: 380, gain: 0.85 },
})

/* ---------- snail ---------- */
const SNAIL_FOOT =
  'M2.6 18.6C2.6 15.4 3.6 13 5 13C6.2 13 7 14 7 15.4V17.8H19.4C20.6 17.8 21.4 18.6 21.4 19.6C21.4 20.6 20.6 21.4 19.4 21.4H5.4C3.8 21.4 2.6 20.2 2.6 18.6Z'

export const snail = /*#__PURE__*/ make({
  id: 'snail',
  name: 'Snail',
  category: 'nature',
  tags: ['slow', 'animal', 'garden', 'shell', 'loading'],
  root: 'snail',
  layers: [
    { part: 'stalks', shape: circle(3.2, 9.4, 1) + circle(6.8, 9.8, 1), lines: 'M4.2 13.4L3.4 10.2M5.8 13.6L6.6 10.6', w: 1.3, accent: true },
    { part: 'foot', shape: SNAIL_FOOT, line: scaleAbs(SNAIL_FOOT, 0.94, 12, 17.6) },
    { part: 'shell', shape: circle(13.6, 11.2, 5.8), marks: spiral(13.6, 11.2, 0.4, 3.9, 1.4, 180), mw: 1.4, glint: 'M9.4 10C9.8 8.6 10.8 7.4 12 6.9' },
  ],
  pivots: { snail: [12, 21.4], stalks: [5, 13.4], shell: [13.6, 17] },
  motion: [
    M.fromX('snail', -3, { stiffness: 22, damping: 9 }),
    M.swing('stalks', -16, { stiffness: 120, damping: 4, delay: 0.1, hit: H.ends(2, 0.3) }),
    M.stretchX('foot', 0.1, { stiffness: 80, damping: 6 }),
    M.swing('shell', 5, { stiffness: 90, damping: 6 }),
  ],
  sound: { material: 'bubble', pitch: 420, gain: 0.75 },
})

/* ---------- butterfly ---------- */
const WING = 'M10.6 11C9.4 6.8 6.8 3.8 4.4 3.8C3 3.8 2.4 4.8 2.6 6.4C2.9 8.8 4.4 10.8 6.8 11.6C4.8 12.4 3.8 14 3.9 15.8C4 18 5.6 19.4 7.4 19.2C9 19 10.2 17.2 10.6 14.8Z'

export const butterfly = /*#__PURE__*/ make({
  id: 'butterfly',
  name: 'Butterfly',
  category: 'nature',
  tags: ['insect', 'spring', 'change', 'nature', 'free'],
  root: 'fly',
  layers: [
    { part: 'body', shape: roundRect(11.3, 7.2, 1.4, 12, 0.7), lines: 'M11.6 7.4L10.2 4M12.4 7.4L13.8 4', w: 1.3, accent: true },
    {
      part: 'wings',
      shape: WING + mirrorX(WING),
      dots: circle(5.6, 7.2, 1.1) + circle(18.4, 7.2, 1.1) + circle(7.2, 16.2, 0.9) + circle(16.8, 16.2, 0.9),
      glint: 'M4.4 6.4C4.6 5.8 5 5.4 5.6 5.3',
    },
  ],
  pivots: { fly: [12, 12], wings: [12, 12], body: [12, 12] },
  motion: [
    { part: 'wings', prop: 'scaleX', kick: -0.7, stiffness: 200, damping: 2.4, hit: H.ends(3, 0.3) },
    M.hop('fly', -2.4, { stiffness: 60, damping: 6 }),
    M.swing('fly', 6, { stiffness: 70, damping: 6 }),
  ],
  sound: { material: 'paper', pitch: 1100, gain: 0.65 },
})

/* ---------- bee ---------- */
export const bee = /*#__PURE__*/ make({
  id: 'bee',
  name: 'Bee',
  category: 'nature',
  tags: ['insect', 'honey', 'busy', 'buzz', 'work'],
  root: 'bee',
  layers: [
    { part: 'wings', shape: tilted(9.8, 5.8, 3, 2, 70) + tilted(14.2, 5.8, 3, 2, 110), glint: 'M8.4 4.6C8.6 4 9 3.6 9.6 3.4' },
    { shape: 'M18.6 13.8L21.2 14.6C21.6 14.7 21.6 15.3 21.2 15.4L18.6 16.2Z', lines: 'M6.4 10.6L4.6 8.2M8 9.8L7.6 7.4', w: 1.3, accent: true },
    {
      part: 'body',
      shape: ellipse(12, 15, 6.8, 5),
      marks: 'M11 10.4V19.6M14.8 10.6V19.4',
      mw: 1.6,
      dots: circle(7.8, 14, 0.9),
      glint: 'M6.8 14C7 12.8 7.6 11.8 8.6 11.2',
    },
  ],
  pivots: { bee: [12, 13], wings: [12, 8.6], body: [12, 15] },
  motion: [
    M.nudge('bee', 1.2, { stiffness: 900, damping: 5, hit: H.ends(4, 0.3) }),
    M.hop('bee', -1.4, { stiffness: 600, damping: 5 }),
    { part: 'wings', prop: 'scaleY', kick: -0.6, stiffness: 1200, damping: 3 },
  ],
  sound: { material: 'zap', pitch: 1200, gain: 0.45 },
})

/* ---------- whale ---------- */
const WHALE =
  'M3.4 12.2C4.4 9.4 7 8 10.2 8C13.6 8 15.6 9.8 16.8 12C17.3 12.9 17.9 13 18.4 12.4L19.4 11.2L20.8 12.2' +
  'C19.8 15.8 17.6 18.8 13.4 19H7.6C4.8 19 2.6 17.2 2.6 14.6C2.6 13.7 2.9 12.8 3.4 12.2Z'
const FLUKE = 'M20.1 11.5C19.1 11.2 18 10.2 17.8 8.6C18.9 8.6 19.7 9.2 20.2 10C20.6 9 21.4 8.2 22 8C22.2 9.6 21.4 11 20.1 11.5Z'

export const whale = /*#__PURE__*/ make({
  id: 'whale',
  name: 'Whale',
  category: 'nature',
  tags: ['ocean', 'sea', 'animal', 'big', 'marine'],
  root: 'whale',
  layers: [
    { part: 'spout', lines: 'M8.6 6.4V3.6M8.6 4.6C7.9 3.6 6.8 3.3 5.8 3.6M8.6 4.6C9.3 3.6 10.4 3.3 11.4 3.6', w: 1.5 },
    { part: 'tail', shape: FLUKE, accent: true },
    {
      part: 'body',
      shape: WHALE,
      dots: circle(6.6, 13, 0.9),
      marks: 'M3.4 15.4C5.2 16.2 7.2 16.2 9 15.4',
      mw: 1.3,
      glint: 'M5.4 11.2C6.4 10 7.8 9.4 9.4 9.3',
    },
  ],
  pivots: { whale: [11, 19], spout: [8.6, 6.6], tail: [19.6, 11.6], body: [11, 19] },
  motion: [
    M.stretchY('spout', -0.9, { stiffness: 140, damping: 7, hit: H.start }),
    { part: 'spout', prop: 'opacity', from: -1, stiffness: 120, damping: 14, clamp: [0, 1] },
    M.hop('whale', -1.4, { stiffness: 90, damping: 6 }),
    M.swing('tail', -22, { stiffness: 140, damping: 5, delay: 0.06 }),
  ],
  sound: { material: 'air', pitch: 380, gain: 0.8 },
})

/* ---------- octopus ---------- */
const OCTOPUS =
  'M5 11.6C5 6.6 8 3.2 12 3.2C16 3.2 19 6.6 19 11.6C19 13.6 19.6 15 21 15.8C21.7 16.2 21.5 17.2 20.7 17.3C18.7 17.5 17.2 16.6 16.4 15.4' +
  'C16.2 17.4 16 19.6 14.6 20.8C14 21.3 13.1 20.9 13.2 20.1C13.4 18.6 13.4 17.2 12.9 16.2H11.1C10.6 17.2 10.6 18.6 10.8 20.1' +
  'C10.9 20.9 10 21.3 9.4 20.8C8 19.6 7.8 17.4 7.6 15.4C6.8 16.6 5.3 17.5 3.3 17.3C2.5 17.2 2.3 16.2 3 15.8C4.4 15 5 13.6 5 11.6Z'

export const octopus = /*#__PURE__*/ make({
  id: 'octopus',
  name: 'Octopus',
  category: 'nature',
  tags: ['ocean', 'sea', 'animal', 'tentacles', 'multitask'],
  root: 'octo',
  layers: [
    {
      part: 'body',
      shape: OCTOPUS,
      line: scaleAbs(OCTOPUS, 0.93, 12, 12),
      dots: ellipse(9.6, 10.2, 1, 1.3) + ellipse(14.4, 10.2, 1, 1.3),
      marks: 'M10.8 13.2C11.5 13.8 12.5 13.8 13.2 13.2',
      mw: 1.2,
      glint: 'M7.2 9.4C7.5 7.6 8.4 6.2 9.8 5.4',
    },
  ],
  pivots: { octo: [12, 20], body: [12, 16] },
  motion: [
    M.swing('octo', 8, { stiffness: 130, damping: 4, hit: H.ends(3, 0.3) }),
    { part: 'body', prop: 'scaleX', kick: 0.18, stiffness: 180, damping: 4 },
    { part: 'body', prop: 'scaleY', kick: -0.12, stiffness: 180, damping: 4 },
  ],
  sound: { material: 'bubble', pitch: 650, gain: 0.75 },
})

/* ---------- squirrel ---------- */
const SQUIRREL =
  'M3.4 9.8C3.6 7.4 5.4 5.6 7.6 5.4L8.2 3.2C8.3 2.8 8.8 2.7 9.1 3L10.6 5.6C11.8 6.6 12.4 8.2 12.2 9.6' +
  'C14 11 14.8 13.4 14.6 15.8C14.4 18.6 13 20.6 10.6 20.8H6.6C5.8 20.8 5.4 20 6 19.4C7 18.4 7.4 17 7.2 15.6' +
  'C6.2 15.2 5.6 14.2 6 13.4C6.3 12.8 6.9 12.6 7.4 12.8C7.2 12.4 6.9 12.1 6.6 12C5 11.9 3.3 11.4 3.4 9.8Z'
const BUSHY_TAIL =
  'M14.6 19.2C19 18.8 21.6 15.2 21.6 11C21.6 6.4 18.6 2.8 14.6 2.8C12.8 2.8 12.2 4.2 12.8 5C13 5.3 13.3 5.5 13.6 5.6' +
  'C15.8 6.2 16.6 8.4 16.4 10.6C16.2 13 16 15.4 15.6 17.2C15.4 18 14.9 18.6 14.6 19.2Z'

export const squirrel = /*#__PURE__*/ make({
  id: 'squirrel',
  name: 'Squirrel',
  category: 'nature',
  tags: ['animal', 'forest', 'save', 'stash', 'autumn'],
  root: 'squirrel',
  layers: [
    { part: 'tail', shape: BUSHY_TAIL, glint: 'M19.8 9.4C19.4 7.6 18.4 6.2 17 5.4' },
    { part: 'body', shape: SQUIRREL, dots: circle(6.6, 8.8, 0.8), glint: 'M4.8 8.8C5.1 7.8 5.7 7 6.5 6.6' },
  ],
  pivots: { squirrel: [10, 20.8], tail: [15.4, 18.2], body: [10, 20.8] },
  motion: [
    M.swing('tail', -16, { stiffness: 140, damping: 5, hit: H.ends(2, 0.3) }),
    M.hop('squirrel', -2, { stiffness: 240, damping: 9 }),
    M.stretchY('body', 0.1, { stiffness: 260, damping: 8 }),
  ],
  sound: { material: 'wood', pitch: 840, gain: 0.7 },
})

/* ---------- owl ---------- */
const OWL =
  'M5.2 6.2L4.8 3.2C4.7 2.6 5.3 2.2 5.8 2.6L8.4 4.6C9.5 4.1 10.7 3.8 12 3.8C13.3 3.8 14.5 4.1 15.6 4.6L18.2 2.6C18.7 2.2 19.3 2.6 19.2 3.2' +
  'L18.8 6.2C19.6 7.6 20 9.2 20 11V14C20 18 16.4 21.2 12 21.2C7.6 21.2 4 18 4 14V11C4 9.2 4.4 7.6 5.2 6.2Z'
const OWL_EYES = [8.9, 15.1]

export const owl = /*#__PURE__*/ make({
  id: 'owl',
  name: 'Owl',
  category: 'nature',
  tags: ['bird', 'night', 'wise', 'learn', 'watch'],
  root: 'owl',
  layers: [
    {
      part: 'body',
      shape: OWL + circle(OWL_EYES[0], 10.4, 2.85) + circle(OWL_EYES[1], 10.4, 2.85),
      rule: 'evenodd',
      line: scaleAbs(OWL, 0.92, 12, 12),
      dots: 'M11 13.6H13L12 15.4Z',
      marks: 'M7 15.4C7.6 17.2 8.8 18.4 10.2 19M17 15.4C16.4 17.2 15.2 18.4 13.8 19',
      mw: 1.3,
      glint: 'M6.2 15.4C5.9 14.4 5.8 13.4 5.9 12.4',
    },
    { part: 'eyes', shape: circle(OWL_EYES[0], 10.4, 2.1) + circle(OWL_EYES[1], 10.4, 2.1), dots: circle(OWL_EYES[0] + 0.4, 10.6, 0.9) + circle(OWL_EYES[1] - 0.4, 10.6, 0.9) },
  ],
  pivots: { owl: [12, 21.2], body: [12, 21.2], eyes: [12, 10.4] },
  motion: [
    { part: 'eyes', prop: 'scaleY', from: -0.92, stiffness: 260, damping: 16, delay: 0.12, hit: H.at({ pitch: 1 }) },
    M.swing('owl', 10, { stiffness: 90, damping: 6 }),
    M.stretchY('body', -0.06, { stiffness: 200, damping: 8 }),
  ],
  sound: { material: 'bubble', pitch: 380, gain: 0.8 },
})

/* ---------- feather ---------- */
const VANE = 'M20.4 3.6C14 3.4 8.2 7.6 7 14.2C6.8 15.4 7.4 16.4 8.6 16.6C9 16.6 9.4 16.6 9.8 16.4C15.2 15.6 19.6 10.6 20.4 3.6Z'

export const feather = /*#__PURE__*/ make({
  id: 'feather',
  name: 'Feather',
  category: 'nature',
  tags: ['light', 'write', 'quill', 'soft', 'bird'],
  root: 'feather',
  layers: [
    {
      part: 'vane',
      shape: VANE,
      line: scaleAbs(VANE, 0.92, 13.4, 10),
      lines: 'M8.6 15.4L3.6 20.4',
      w: 1.8,
      marks: 'M18.4 5.6L8.8 15.2M13.4 10.6L16.6 11M11 13L13.4 13.4',
      mw: 1.2,
      glint: 'M9 12.4C9.6 10.8 10.6 9.4 11.8 8.4',
    },
  ],
  pivots: { feather: [12, 12], vane: [12, 12] },
  motion: [
    M.fromY('feather', -5, { stiffness: 30, damping: 8, hit: H.start }),
    M.swing('feather', 16, { stiffness: 50, damping: 4 }),
    M.nudge('feather', 2, { stiffness: 40, damping: 4 }),
  ],
  sound: { material: 'air', pitch: 1000, gain: 0.55 },
})

/* ---------- bone ---------- */
/** A bone along the angle `deg`, centred on (cx, cy): two round knobs at each end and a straight shaft. */
const boneAt = (cx, cy, deg) => {
  const a = (deg * Math.PI) / 180
  const P = (x, y) => `${n(cx + x * Math.cos(a) - y * Math.sin(a))} ${n(cy + x * Math.sin(a) + y * Math.cos(a))}`
  const r = 2.3
  const k = 6.3 // knob centre along the bone
  const s = 1.3 // half the shaft
  const e = 1.8 // knob centre out from the axis
  const xs = n(k - Math.sqrt(r * r - (e - s) ** 2))
  const xn = n(k + Math.sqrt(r * r - e * e))
  const A = `A${r} ${r} 0 1 1 `
  return `M${P(-xs, -s)}L${P(xs, -s)}${A}${P(xn, 0)}${A}${P(xs, s)}L${P(-xs, s)}${A}${P(-xn, 0)}${A}${P(-xs, -s)}Z`
}
const BONE = boneAt(12, 12, -45)

export const bone = /*#__PURE__*/ make({
  id: 'bone',
  name: 'Bone',
  category: 'nature',
  tags: ['dog', 'pet', 'treat', 'fossil', 'skeleton'],
  root: 'bone',
  layers: [{ part: 'shape', shape: BONE, glint: 'M6.2 15.4C6.4 14.6 6.9 14 7.6 13.8' }],
  pivots: { bone: [12, 12] },
  motion: [
    M.spin('bone', -150, { stiffness: 60, damping: 9 }),
    M.fromY('bone', -5, { stiffness: 160, damping: 9, hit: H.land(2, 0.3) }),
  ],
  sound: { material: 'thud', pitch: 600, gain: 0.8 },
})

/* ---------- egg ---------- */
const EGG = 'M12 2.8C15.8 2.8 19 8.4 19 13.6C19 18 15.9 21.2 12 21.2C8.1 21.2 5 18 5 13.6C5 8.4 8.2 2.8 12 2.8Z'
/** Points along an absolute path of M and C commands. */
const sampleCubic = (d, per = 24) => {
  const nums = d.match(/-?\d*\.?\d+/g).map(Number)
  const pts = [[nums[0], nums[1]]]
  for (let i = 2; i + 5 < nums.length; i += 6) {
    const [x0, y0] = pts[pts.length - 1]
    const [x1, y1, x2, y2, x3, y3] = nums.slice(i, i + 6)
    for (let j = 1; j <= per; j++) {
      const t = j / per
      const u = 1 - t
      pts.push([u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3])
    }
  }
  pts.pop() // the last point closes onto the first
  return pts
}
const CRACK = [[3.6, 10.6], [7.4, 9], [9.6, 11.2], [12.2, 9.2], [14.6, 11.2], [17, 9.2], [20.4, 10.6]]
const crackY = (x) => {
  for (let i = 1; i < CRACK.length; i++) {
    const [x0, y0] = CRACK[i - 1]
    const [x1, y1] = CRACK[i]
    if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)
  }
  return CRACK[CRACK.length - 1][1]
}
/** The egg split along the zigzag crack: the cap (above) or the base (below), with a gap between. */
const eggPiece = (upper, gap = 0.55) => {
  const pts = sampleCubic(EGG)
  const inside = ([x, y]) => (upper ? y < crackY(x) - gap : y > crackY(x) + gap)
  const k = pts.length
  // walk the outline from a point that is inside, and keep the run of inside points
  const start = pts.findIndex((p, i) => inside(p) && !inside(pts[(i - 1 + k) % k]))
  const run = []
  for (let i = 0; i < k; i++) {
    const p = pts[(start + i) % k]
    if (!inside(p)) break
    run.push(p)
  }
  const first = run[0]
  const last = run[run.length - 1]
  const zig = CRACK.map(([x, y]) => [x, y + (upper ? -gap : gap)]).filter(([x]) => x > Math.min(first[0], last[0]) + 0.3 && x < Math.max(first[0], last[0]) - 0.3)
  const back = last[0] > first[0] ? zig.reverse() : zig
  return 'M' + [...run, ...back].map(([x, y]) => `${n(x)} ${n(y)}`).join('L') + 'Z'
}

export const egg = /*#__PURE__*/ make({
  id: 'egg',
  name: 'Egg',
  category: 'nature',
  tags: ['easter', 'hatch', 'new', 'breakfast', 'surprise'],
  root: 'egg',
  layers: [
    { part: 'base', shape: eggPiece(false), glint: 'M6.8 15.6C6.8 14.6 7 13.6 7.4 12.8' },
    { part: 'cap', shape: eggPiece(true) },
  ],
  pivots: { egg: [12, 21.2], cap: [4.4, 10.4], base: [12, 21.2] },
  motion: [
    M.swing('egg', 9, { stiffness: 220, damping: 5, hit: H.ends(3, 0.3) }),
    M.swing('cap', -16, { stiffness: 240, damping: 7, delay: 0.18, hit: H.at({ pitch: 1.4, gain: 0.6 }) }),
    M.hop('cap', -1.2, { stiffness: 260, damping: 8, delay: 0.18 }),
  ],
  sound: { material: 'click', pitch: 1150, gain: 0.6 },
})

/* ---------- shell ---------- */
const SHELL_C = [12, 13.2]
const SHELL_R = 8.4
const shellAt = (deg, r = SHELL_R) => [n(SHELL_C[0] + Math.cos((deg * Math.PI) / 180) * r), n(SHELL_C[1] + Math.sin((deg * Math.PI) / 180) * r)]
const SEASHELL = (() => {
  const pts = [-165, -135, -105, -75, -45, -15].map((d) => shellAt(d))
  let d = `M10.4 19.4L${pts[0].join(' ')}`
  for (let i = 1; i < pts.length; i++) d += `A2.4 2.4 0 0 1 ${pts[i].join(' ')}`
  return d + 'L13.6 19.4Q12 20.4 10.4 19.4Z'
})()
const SHELL_RIBS = [-135, -105, -75, -45]
  .map((deg) => {
    const [x, y] = shellAt(deg, 6.4)
    const fx = 12 + (x - 12) * 0.42
    const fy = 18.6 + (y - 18.6) * 0.42
    return `M${n(fx)} ${n(fy)}L${x} ${y}`
  })
  .join('')

export const shell = /*#__PURE__*/ make({
  id: 'shell',
  name: 'Shell',
  category: 'nature',
  tags: ['beach', 'sea', 'ocean', 'scallop', 'summer'],
  root: 'shell',
  layers: [
    { shape: roundedPolygon([[9.4, 20.2], [14.6, 20.2], [14, 21.8], [10, 21.8]], 0.5), accent: true },
    { part: 'fan', shape: SEASHELL, marks: SHELL_RIBS, mw: 1.15, glint: 'M5.6 10.6C6.2 9 7.2 7.6 8.6 6.6' },
  ],
  pivots: { shell: [12, 21], fan: [12, 19.6] },
  motion: [
    M.stretchX('fan', -0.3, { stiffness: 220, damping: 8, hit: H.start }),
    M.stretchY('fan', 0.12, { stiffness: 220, damping: 8 }),
    M.swing('shell', 8, { stiffness: 110, damping: 5, delay: 0.05 }),
  ],
  sound: { material: 'chime', pitch: 1250, gain: 0.5 },
})

/* ---------- footprints ---------- */
/** A bare left footprint drawn pointing up around the origin: the sole, and the toes as [x, y, r]. */
const SOLE = 'M0.4 -3.2C2 -3.2 2.8 -1.8 2.6 0.2C2.4 1.8 1.6 2.6 1.6 4C1.6 5.4 0.9 6.2 -0.2 6.2C-1.4 6.2 -2 5.2 -1.9 4C-1.8 2.8 -2.6 1.6 -2.6 -0.2C-2.6 -2 -1.4 -3.2 0.4 -3.2Z'
const TOES = [[1.4, -4.9, 0.95], [-0.5, -4.9, 0.72], [-2, -4.1, 0.6]]
/** A footprint at (x, y) turned by deg; `right` mirrors it into a right foot. */
const print = (x, y, deg, right = false) => {
  const a = (deg * Math.PI) / 180
  const m = right ? -1 : 1
  const at = (px, py) => [x + px * m * Math.cos(a) - py * Math.sin(a), y + px * m * Math.sin(a) + py * Math.cos(a)]
  return place(right ? mirrorX(SOLE, 0) : SOLE, x, y, deg) + TOES.map(([tx, ty, r]) => circle(...at(tx, ty), r)).join('')
}
export const footprints = /*#__PURE__*/ make({
  id: 'footprints',
  name: 'Footprints',
  category: 'nature',
  tags: ['steps', 'walk', 'track', 'journey', 'progress'],
  layers: [
    { part: 'stepL', shape: print(7.4, 13.8, -8), glint: 'M5.4 13.4C5.4 12.6 5.6 12 6 11.6' },
    { part: 'stepR', shape: print(16.4, 8, 10, true) },
  ],
  pivots: { stepL: [7.6, 15], stepR: [16.4, 8.6] },
  motion: [
    M.pop('stepL', -0.5, { stiffness: 260, damping: 10, hit: H.start }),
    { part: 'stepL', prop: 'opacity', from: -1, stiffness: 200, damping: 14, clamp: [0, 1] },
    M.pop('stepR', -0.5, { stiffness: 260, damping: 10, delay: 0.22, hit: H.at({ pitch: 1.12 }) }),
    { part: 'stepR', prop: 'opacity', from: -1, stiffness: 200, damping: 14, clamp: [0, 1], delay: 0.22 },
  ],
  sound: { material: 'thud', pitch: 520, gain: 0.75 },
})

/* ---------- acorn ---------- */
const ACORN_CAP = 'M4.6 10.2C4.6 7 7.8 4.8 12 4.8C16.2 4.8 19.4 7 19.4 10.2C19.4 10.9 18.9 11.4 18.2 11.4H5.8C5.1 11.4 4.6 10.9 4.6 10.2Z'
const NUT = 'M6.4 12.6H17.6C17.6 17 15.4 20.2 12.6 21.4C12.2 21.6 11.8 21.6 11.4 21.4C8.6 20.2 6.4 17 6.4 12.6Z'

export const acorn = /*#__PURE__*/ make({
  id: 'acorn',
  name: 'Acorn',
  category: 'nature',
  tags: ['autumn', 'nut', 'oak', 'seed', 'fall'],
  root: 'acorn',
  layers: [
    { part: 'cap', shape: ACORN_CAP, lines: 'M12 4.8C12 3.6 12.6 2.6 13.6 2.2', w: 1.6, accent: true },
    { part: 'nut', shape: NUT, glint: 'M8.4 14.6C8.6 15.8 9.2 17 10 17.8' },
  ],
  pivots: { acorn: [12, 21.4], cap: [5, 11.4], nut: [12, 21.4] },
  motion: [
    M.fromY('acorn', -6, { stiffness: 180, damping: 10, hit: H.land(2, 0.3) }),
    M.stretchY('nut', -0.12, { stiffness: 300, damping: 8, delay: 0.1 }),
    M.swing('cap', -10, { stiffness: 220, damping: 6, delay: 0.12 }),
  ],
  sound: { material: 'wood', pitch: 900, gain: 0.75 },
})

/* ---------- palm ---------- */
/** A curved, pointed frond from a to b, arching to the left of the way it grows. */
const frond = ([ax, ay], [bx, by], bend, width) => {
  const mx = (ax + bx) / 2
  const my = (ay + by) / 2
  const len = Math.hypot(bx - ax, by - ay)
  const nx = (ay - by) / len
  const ny = (bx - ax) / len
  const c1 = [n(mx + nx * (bend + width)), n(my + ny * (bend + width))]
  const c2 = [n(mx + nx * (bend - width)), n(my + ny * (bend - width))]
  return `M${n(ax)} ${n(ay)}Q${c1[0]} ${c1[1]} ${n(bx)} ${n(by)}Q${c2[0]} ${c2[1]} ${n(ax)} ${n(ay)}Z`
}
const FRONDS =
  frond([13.6, 8.6], [21.4, 12], -3, 1.7) + frond([10.6, 8.6], [2.6, 12], 3, 1.7) + frond([12.6, 7.2], [17.6, 2.6], -1.4, 1.4) + frond([11.6, 7.2], [6.4, 2.4], 1.4, 1.4)
const FROND_LINES = [[[13.6, 8.6], [21.4, 12], -3], [[10.6, 8.6], [2.6, 12], 3], [[12.6, 7.2], [17.6, 2.6], -1.4], [[11.6, 7.2], [6.4, 2.4], 1.4]]
  .map(([[ax, ay], [bx, by], bend]) => {
    const len = Math.hypot(bx - ax, by - ay)
    const cx = (ax + bx) / 2 + ((ay - by) / len) * bend
    const cy = (ay + by) / 2 + ((bx - ax) / len) * bend
    return `M${ax} ${ay}Q${n(cx)} ${n(cy)} ${bx} ${by}`
  })
  .join('')
const PALM_TRUNK = 'M9.6 21.4C10 17 10.6 12.8 11.4 9.8H13C12.6 12.8 12.2 17 12.4 21.4Z'

export const palm = /*#__PURE__*/ make({
  id: 'palm',
  name: 'Palm',
  category: 'nature',
  tags: ['tree', 'beach', 'tropical', 'vacation', 'island'],
  root: 'palm',
  layers: [
    { part: 'trunk', shape: PALM_TRUNK, marks: 'M10.2 18.2H12.4M10.6 15.2H12.6M11 12.4H12.8', mw: 1, accent: true },
    { part: 'fronds', shape: FRONDS, line: FROND_LINES, glint: 'M5.4 9.4C6.4 8.8 7.6 8.5 8.8 8.5' },
  ],
  pivots: { palm: [11, 21.4], fronds: [12, 8.6], trunk: [11, 21.4] },
  motion: [
    M.swing('palm', 6, { stiffness: 70, damping: 5, hit: H.ends(2, 0.3) }),
    M.swing('fronds', -8, { stiffness: 110, damping: 4, delay: 0.06 }),
    M.stretchY('fronds', -0.12, { stiffness: 200, damping: 6 }),
  ],
  sound: { material: 'paper', pitch: 620, gain: 0.75 },
})

/* ---------- snowman ---------- */
export const snowman = /*#__PURE__*/ make({
  id: 'snowman',
  name: 'Snowman',
  category: 'weather',
  tags: ['winter', 'snow', 'christmas', 'cold', 'holiday'],
  root: 'snowman',
  layers: [
    { lines: 'M6.8 14.2L3.4 11.8M4.6 12.6L4.2 10.8M17.2 14.2L20.6 11.8M19.4 12.6L19.8 10.8', w: 1.5 },
    { part: 'bottom', shape: circle(12, 16.2, 5.4), dots: circle(12, 14.2, 0.8) + circle(12, 17.2, 0.8), glint: 'M7.8 15.4C8 14.2 8.6 13.2 9.6 12.6' },
    { part: 'head', shape: circle(12, 6.6, 3.3), dots: circle(10.7, 5.8, 0.65) + circle(13.3, 5.8, 0.65) + 'M11.6 6.9C12.4 7 13.6 7.3 14.6 7.6C13.6 7.9 12.4 8.2 11.6 8.3C11.2 8.3 11 8 11 7.6C11 7.2 11.2 6.9 11.6 6.9Z' },
  ],
  pivots: { snowman: [12, 21.6], head: [12, 9.8], bottom: [12, 21.6] },
  motion: [
    M.swing('snowman', 7, { stiffness: 120, damping: 5, hit: H.ends(2, 0.3) }),
    M.swing('head', -12, { stiffness: 160, damping: 5, delay: 0.06 }),
    M.stretchY('bottom', -0.08, { stiffness: 240, damping: 8 }),
  ],
  sound: { material: 'pop', pitch: 680, gain: 0.7 },
})

/* ---------- fog ---------- */
const FOG_CLOUD = scaleAbs(CLOUD, 0.72, 12, 2.4)

export const fog = /*#__PURE__*/ make({
  id: 'fog',
  name: 'Fog',
  category: 'weather',
  tags: ['weather', 'mist', 'haze', 'blur', 'forecast'],
  layers: [
    { part: 'fog1', lines: 'M3.4 15.4H14.4M17.4 15.4H20.6', w: 1.8 },
    { part: 'fog2', lines: 'M6.4 18.4H19', w: 1.8 },
    { part: 'fog3', lines: 'M3.4 21.4H8.4M11.4 21.4H16', w: 1.8 },
    { part: 'cloud', shape: FOG_CLOUD, line: scaleAbs(FOG_CLOUD, 0.92, 12, 7.6), glint: scaleAbs(CLOUD_GLINT, 0.72, 12, 2.4) },
  ],
  pivots: { cloud: [12, 12], fog1: [12, 15.4], fog2: [12, 18.4], fog3: [12, 21.4] },
  motion: [
    M.nudge('fog1', 2.6, { stiffness: 50, damping: 5, hit: H.start }),
    M.nudge('fog2', -2.2, { stiffness: 45, damping: 5, delay: 0.06 }),
    M.nudge('fog3', 2, { stiffness: 40, damping: 5, delay: 0.12 }),
    M.nudge('cloud', -1, { stiffness: 50, damping: 6 }),
  ],
  sound: { material: 'air', pitch: 300, gain: 0.7 },
})

/* ---------- eclipse ---------- */
const ECL_MOON = [13.4, 10.8]
/** What is left of circle 1 when circle 2 (radius already including the gap) covers most of it: a thin crescent. */
const lune = ([x1, y1], r1, [x2, y2], r2) => {
  const d = Math.hypot(x2 - x1, y2 - y1)
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d)
  const h = Math.sqrt(r1 * r1 - a * a)
  const tu = Math.atan2(y2 - y1, x2 - x1)
  const phi = Math.atan2(h, a)
  const P = (t) => `${n(x1 + Math.cos(t) * r1)} ${n(y1 + Math.sin(t) * r1)}`
  const outer = 2 * Math.PI - 2 * phi
  const inner = 2 * Math.atan2(h, d - a)
  return `M${P(tu + phi)}A${r1} ${r1} 0 ${outer > Math.PI ? 1 : 0} 1 ${P(tu - phi)}A${r2} ${r2} 0 ${inner > Math.PI ? 1 : 0} 0 ${P(tu + phi)}Z`
}

export const eclipse = /*#__PURE__*/ make({
  id: 'eclipse',
  name: 'Eclipse',
  category: 'weather',
  tags: ['sun', 'moon', 'space', 'dark', 'astronomy'],
  layers: [
    { part: 'corona', lines: rays(12, 12, 8.2, 9.8, [0, 45, 90, 135, 180, 225, 270, 315]), w: 1.8 },
    { part: 'ring', shape: lune([12, 12], 6.4, ECL_MOON, 6.2), accent: true },
    { part: 'moon', shape: circle(ECL_MOON[0], ECL_MOON[1], 5.3), glint: 'M10.2 9.2C10.6 8 11.4 7.1 12.4 6.6' },
  ],
  pivots: { corona: [12, 12], ring: [12, 12], moon: ECL_MOON },
  motion: [
    M.fromX('moon', -5, { stiffness: 50, damping: 11 }),
    M.fromY('moon', 4, { stiffness: 50, damping: 11 }),
    { part: 'ring', prop: 'opacity', from: -1, stiffness: 40, damping: 12, clamp: [0, 1], delay: 0.12 },
    M.pop('corona', -0.4, { stiffness: 160, damping: 8, delay: 0.16, hit: H.at({ pitch: 1 }) }),
    M.spin('corona', -30, { stiffness: 50, damping: 9, delay: 0.16 }),
  ],
  sound: { material: 'chime', pitch: 700, gain: 0.55 },
})

export const setI = [
  cloudRain, cloudSnow, cloudSun, storm, wind, tornado, rainbow, thermometer, sunrise, sunset, mountain, tree, pine, cactus, flower,
  sprout, mushroom, clover, wave, volcano, planet, comet, telescope, cat, dog, bird, rabbit, turtle, snail, butterfly, bee,
  whale, octopus, squirrel, owl, feather, bone, egg, shell, footprints, acorn, palm, snowman, fog, eclipse,
]
