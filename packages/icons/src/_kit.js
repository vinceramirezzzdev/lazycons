/*
 * Shared drawing kit for the five styles. Every style of an icon keeps the same
 * data-part names and pivots, so one motion + sound recipe drives all of them.
 * `{uid}` is replaced per rendered instance so gradient and mask ids never collide.
 */

const n = (v) => +v.toFixed(3)

export const VARIANTS = [
  { id: 'solid', name: 'Solid' },
  { id: 'outline', name: 'Outline' },
  { id: 'duotone', name: 'Duotone' },
  { id: 'glass', name: 'Glass' },
  { id: 'pillow', name: 'Pillow' },
]

/** Outline stroke: 1.8 on the 24 grid, round ends and corners. */
export const STROKE = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"'

/** Duotone: opacity of the secondary (background) layer. */
export const DUO = 'opacity=".35"'

export const circle = /*#__NO_SIDE_EFFECTS__*/ (cx, cy, r) =>
  `M${n(cx - r)} ${n(cy)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0Z`

/**
 * Scales an absolute path (M L C Q S T H V Z only) about (cx, cy), then moves it by (dx, dy).
 * Used to make smaller or shifted copies of a shape, e.g. the smoked shape behind a glass one.
 */
export const scaleAbs = /*#__NO_SIDE_EFFECTS__*/ (d, s, cx = 12, cy = 12, dx = 0, dy = 0) => {
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?/g)
  let out = ''
  let cmd = ''
  let axis = 0 // 0 → next number is x, 1 → y
  for (const tk of tokens) {
    if (/[A-Za-z]/.test(tk)) {
      if (/[a-y]/.test(tk) || /[A]/.test(tk)) throw new Error(`scaleAbs: unsupported command ${tk}`)
      cmd = tk
      axis = cmd === 'V' ? 1 : 0
      out += tk
      continue
    }
    const v = +tk
    const isY = cmd === 'V' || (cmd !== 'H' && axis === 1)
    out += (out.endsWith(cmd) ? '' : ' ') + n(isY ? cy + (v - cy) * s + dy : cx + (v - cx) * s + dx)
    if (cmd !== 'H' && cmd !== 'V') axis = 1 - axis
  }
  return out
}

/** A closed polygon whose corners are rounded with radius r (each corner becomes a quadratic curve). */
export const roundedPolygon = /*#__NO_SIDE_EFFECTS__*/ (pts, r) => {
  const k = pts.length
  const corner = (i) => {
    const [x, y] = pts[i]
    const [px, py] = pts[(i - 1 + k) % k]
    const [nx, ny] = pts[(i + 1) % k]
    const lp = Math.hypot(px - x, py - y)
    const ln = Math.hypot(nx - x, ny - y)
    const rp = Math.min(r, lp / 2)
    const rn = Math.min(r, ln / 2)
    return {
      a: [x + ((px - x) / lp) * rp, y + ((py - y) / lp) * rp],
      v: [x, y],
      b: [x + ((nx - x) / ln) * rn, y + ((ny - y) / ln) * rn],
    }
  }
  const cs = pts.map((_, i) => corner(i))
  let d = `M${n(cs[0].b[0])} ${n(cs[0].b[1])}`
  for (let i = 1; i <= k; i++) {
    const c = cs[i % k]
    d += `L${n(c.a[0])} ${n(c.a[1])}Q${n(c.v[0])} ${n(c.v[1])} ${n(c.b[0])} ${n(c.b[1])}`
  }
  return d + 'Z'
}

/** Points of a star with `count` tips, the first tip straight up. */
export const starPoints = /*#__NO_SIDE_EFFECTS__*/ (cx, cy, outer, inner, count = 5) =>
  Array.from({ length: count * 2 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / count
    const r = i % 2 ? inner : outer
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]
  })

/** Points of a gear: `teeth` trapezoid teeth between radius `inner` (root) and `outer` (tip). */
export const gearPoints = /*#__NO_SIDE_EFFECTS__*/ (cx, cy, outer, inner, teeth, offset = 0) => {
  const pitch = (2 * Math.PI) / teeth
  const pts = []
  for (let i = 0; i < teeth; i++) {
    const a = offset + i * pitch
    for (const [r, da] of [[inner, -0.3], [outer, -0.17], [outer, 0.17], [inner, 0.3]]) {
      pts.push([cx + Math.cos(a + da * pitch) * r, cy + Math.sin(a + da * pitch) * r])
    }
  }
  return pts
}

/** A four-pointed sparkle centred on (cx, cy), `s` from the centre to each tip. */
export const sparkle = /*#__NO_SIDE_EFFECTS__*/ (cx, cy, s) => {
  const q = s * 0.16
  return (
    `M${n(cx)} ${n(cy - s)}Q${n(cx + q)} ${n(cy - q)} ${n(cx + s)} ${n(cy)}` +
    `Q${n(cx + q)} ${n(cy + q)} ${n(cx)} ${n(cy + s)}Q${n(cx - q)} ${n(cy + q)} ${n(cx - s)} ${n(cy)}` +
    `Q${n(cx - q)} ${n(cy - q)} ${n(cx)} ${n(cy - s)}Z`
  )
}

export const roundRect = /*#__NO_SIDE_EFFECTS__*/ (x, y, w, h, r) =>
  `M${n(x + r)} ${n(y)}H${n(x + w - r)}A${n(r)} ${n(r)} 0 0 1 ${n(x + w)} ${n(y + r)}V${n(y + h - r)}` +
  `A${n(r)} ${n(r)} 0 0 1 ${n(x + w - r)} ${n(y + h)}H${n(x + r)}A${n(r)} ${n(r)} 0 0 1 ${n(x)} ${n(y + h - r)}` +
  `V${n(y + r)}A${n(r)} ${n(r)} 0 0 1 ${n(x + r)} ${n(y)}Z`

export const ellipse = /*#__NO_SIDE_EFFECTS__*/ (cx, cy, rx, ry) =>
  `M${n(cx - rx)} ${n(cy)}a${n(rx)} ${n(ry)} 0 1 0 ${n(2 * rx)} 0a${n(rx)} ${n(ry)} 0 1 0 ${n(-2 * rx)} 0Z`

/*
 * Glass: real-looking frosted glass in front of dark, glossy shapes.
 *  - The panel is see-through: the page shows through it, and the dark shapes behind it are
 *    cut away under the glass and shown only as a heavily blurred copy (frosting).
 *  - Fresnel rim: the whole edge catches light, strongest at the top-left, plus a crisp inner line.
 *  - Thickness: a coloured rim at the bottom-right where light travels through the glass.
 *  - Caustic: light gathering inside the bottom of the glass. Glow: light near the top.
 *  - A sharp specular highlight with a soft halo, and a light streak that sweeps across on play.
 *  - It floats on a soft coloured shadow drawn only outside the glass.
 */
export const GLASS_DEFS =
  // colour tint of the glass: almost clear at the top, deeper towards the bottom
  '<linearGradient id="{uid}-tint" x1="0" y1="0" x2="0" y2="1">' +
  '<stop offset="0" stop-color="currentColor" stop-opacity=".02"/>' +
  '<stop offset=".55" stop-color="currentColor" stop-opacity=".05"/>' +
  '<stop offset="1" stop-color="currentColor" stop-opacity=".14"/>' +
  '</linearGradient>' +
  // light near the top of the glass
  '<radialGradient id="{uid}-glow" cx=".5" cy=".12" r=".65">' +
  '<stop offset="0" stop-color="#fff" stop-opacity=".7"/>' +
  '<stop offset="1" stop-color="#fff" stop-opacity="0"/>' +
  '</radialGradient>' +
  // caustic: light focused inside the bottom of the glass
  '<radialGradient id="{uid}-caustic" cx=".5" cy=".96" r=".42">' +
  '<stop offset="0" stop-color="#fff" stop-opacity=".55"/>' +
  '<stop offset="1" stop-color="#fff" stop-opacity="0"/>' +
  '</radialGradient>' +
  // Fresnel: every edge reflects, the top-left most
  '<linearGradient id="{uid}-fresnel" x1="0" y1="0" x2="1" y2="1">' +
  '<stop offset="0" stop-color="#fff"/>' +
  '<stop offset=".5" stop-color="#fff" stop-opacity=".3"/>' +
  '<stop offset="1" stop-color="#fff" stop-opacity=".75"/>' +
  '</linearGradient>' +
  // thickness: colour picked up along the bottom-right edge
  '<linearGradient id="{uid}-thick" x1="0" y1="0" x2="1" y2="1">' +
  '<stop offset=".5" stop-color="currentColor" stop-opacity="0"/>' +
  '<stop offset="1" stop-color="currentColor" stop-opacity=".6"/>' +
  '</linearGradient>' +
  // hairline edge: keeps the glass readable at 16–24 px
  '<linearGradient id="{uid}-edge" x1="0" y1="0" x2="0" y2="1">' +
  '<stop offset="0" stop-color="currentColor" stop-opacity=".14"/>' +
  '<stop offset="1" stop-color="currentColor" stop-opacity=".4"/>' +
  '</linearGradient>' +
  // gloss on the smoked-glass shapes
  '<linearGradient id="{uid}-gloss" x1="0" y1="0" x2="0" y2="1">' +
  '<stop offset="0" stop-color="#fff" stop-opacity=".42"/>' +
  '<stop offset=".5" stop-color="#fff" stop-opacity="0"/>' +
  '</linearGradient>' +
  // smoked glass: a tinted, see-through body, lighter at the top where light enters
  '<linearGradient id="{uid}-smoke" x1="0" y1="0" x2="0" y2="1">' +
  '<stop offset="0" stop-color="currentColor" stop-opacity=".5"/>' +
  '<stop offset="1" stop-color="currentColor" stop-opacity=".86"/>' +
  '</linearGradient>' +
  // light gathering in the bottom of the smoked glass
  '<radialGradient id="{uid}-ember" cx=".5" cy="1" r=".6">' +
  '<stop offset="0" stop-color="#fff" stop-opacity=".28"/>' +
  '<stop offset="1" stop-color="#fff" stop-opacity="0"/>' +
  '</radialGradient>' +
  // frosting: what is behind the glass, heavily blurred
  '<filter id="{uid}-blur" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="1.7"/></filter>' +
  // the refraction band fades softly into the clear middle
  '<filter id="{uid}-band" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation=".8"/></filter>' +
  // soft edges for highlights
  '<filter id="{uid}-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation=".4"/></filter>' +
  // shadow only (no shape): drawn outside the glass so it never darkens the see-through panel
  '<filter id="{uid}-shadow" x="-30%" y="-30%" width="160%" height="170%">' +
  '<feGaussianBlur in="SourceAlpha" stdDeviation=".9" result="b"/>' +
  '<feOffset in="b" dy=".8" result="o"/>' +
  '<feFlood flood-color="currentColor" flood-opacity=".35"/>' +
  '<feComposite in2="o" operator="in"/>' +
  '</filter>'

/** Two slanted light streaks. They rest off to the right (clipped away) and sweep in from the left. */
const SHINE = 'M25 -1h3.2l-6 26h-3.2zM29.8 -1h1.1l-6 26h-1.1z'

/**
 * Smoked glass: the tinted pieces that sit behind or in front of the clear glass. Never a flat
 * opaque fill: the page shows through it, the top catches a gloss, the bottom gathers a little
 * light, and its rim glows like the clear glass does, just darker.
 */
let smokeCount = 0
export const backShape = (d, fillRule) => {
  const fr = fillRule ? ` fill-rule="${fillRule}"` : ''
  const clip = `{uid}-sm${smokeCount++}`
  return (
    `<clipPath id="${clip}"><path d="${d}"${fillRule ? ` clip-rule="${fillRule}"` : ''}/></clipPath>` +
    `<path d="${d}"${fr} fill="url(#{uid}-smoke)"/>` +
    `<path d="${d}"${fr} fill="url(#{uid}-ember)"/>` +
    `<path d="${d}"${fr} fill="url(#{uid}-gloss)"/>` +
    `<g clip-path="url(#${clip})">` +
    `<path d="${d}" fill="none" stroke="currentColor" stroke-opacity=".35" stroke-width="2" filter="url(#{uid}-band)"/>` +
    `<path d="${d}" fill="none" stroke="url(#{uid}-fresnel)" stroke-opacity=".8" stroke-width="1.3" filter="url(#{uid}-soft)"/>` +
    `<path d="${d}" fill="none" stroke="url(#{uid}-fresnel)" stroke-opacity=".9" stroke-width=".5"/>` +
    `</g>`
  )
}

/**
 * Ink: the few small accents of the glass style that stay solid (a tick, typing dots, a pupil,
 * a clapper). A little true black next to all the glass gives it contrast. Glossy on top.
 */
export const ink = /*#__NO_SIDE_EFFECTS__*/ (d, fillRule) => {
  const fr = fillRule ? ` fill-rule="${fillRule}"` : ''
  return `<path d="${d}"${fr}/><path d="${d}"${fr} fill="url(#{uid}-gloss)"/>`
}

/**
 * An ink stroke (a tick, a line) with a bright line along its top.
 * The strokes carry no dash offset of their own, so a `dash` animation set on a parent
 * group draws all of them in together.
 */
export const inkStroke = /*#__NO_SIDE_EFFECTS__*/ (d, width, extra = '') => {
  const base = `d="${d}" fill="none" stroke-linecap="round" stroke-linejoin="round"${extra}`
  return (
    `<path ${base} stroke="currentColor" stroke-width="${width}"/>` +
    `<path ${base} stroke="#fff" stroke-opacity=".55" stroke-width="${n(width * 0.16)}" transform="translate(-.15 ${n(-width * 0.24)})"/>`
  )
}

/**
 * A mask that hides whatever it is applied to under the glass. `holes` is markup drawn black;
 * a hole may carry a data-part so it can follow glass that moves differently from the masked shape.
 */
export const holeMask = /*#__NO_SIDE_EFFECTS__*/ (id, holes) =>
  `<mask id="${id}" maskUnits="userSpaceOnUse" x="-6" y="-6" width="36" height="36">` +
  `<rect x="-6" y="-6" width="36" height="36" fill="#fff"/>${holes}</mask>`

/**
 * A frosted glass panel.
 * key: unique within the icon · d: the glass outline
 * behind: dark shapes in the same part, drawn sharp outside the glass and blurred inside it
 * seen: extra markup seen only blurred through the glass (may carry a data-part, so it can move)
 * see: how strongly the blurred content shows · glint: path of the specular highlight
 * shine: carries the sweeping light streak
 */
export const frost = /*#__NO_SIDE_EFFECTS__*/ (key, d, { behind = [], seen = '', see = 0.8, glint = '', shine = false, fillRule = '' } = {}) => {
  const clip = `{uid}-${key}`
  const hole = `{uid}-${key}-hole`
  const blurred = behind.map((b) => `<path d="${b}"/>`).join('') + seen
  const out = (
    `<clipPath id="${clip}"><path d="${d}"/></clipPath>` +
    holeMask(hole, `<path d="${d}" fill="#000"/>`) +
    // shadow and the dark shapes behind: only outside the glass
    `<g mask="url(#${hole})"><path d="${d}" filter="url(#{uid}-shadow)"/>${behind.map((b) => backShape(b)).join('')}</g>` +
    // the see-through panel
    `<path d="${d}" fill="#fff" fill-opacity=".2"/>` +
    `<path d="${d}" fill="url(#{uid}-caustic)"/>` +
    // what is behind, frosted: drawn over the caustic so it always reads through the glass
    // (smoked glass seen through frosted glass: tinted, never solid black)
    (blurred ? `<g clip-path="url(#${clip})"><g filter="url(#{uid}-blur)" opacity="${n(see * 0.7)}">${blurred}</g></g>` : '') +
    `<path d="${d}" fill="url(#{uid}-tint)"/>` +
    `<path d="${d}" fill="url(#{uid}-glow)"/>` +
    // edges: refraction band (the glass's thickness bends light, so its rim reads darker),
    // thickness colour, Fresnel glow, crisp inner line, hairline
    `<g clip-path="url(#${clip})">` +
    `<path d="${d}" fill="none" stroke="currentColor" stroke-opacity=".3" stroke-width="3.4" filter="url(#{uid}-band)"/>` +
    `<path d="${d}" fill="none" stroke="url(#{uid}-thick)" stroke-width="1.8" filter="url(#{uid}-soft)"/>` +
    `<path d="${d}" fill="none" stroke="url(#{uid}-fresnel)" stroke-width="2.2" filter="url(#{uid}-soft)"/>` +
    `<path d="${d}" fill="none" stroke="url(#{uid}-fresnel)" stroke-width=".7"/>` +
    `</g>` +
    `<path d="${d}" fill="none" stroke="url(#{uid}-edge)" stroke-width=".6"/>` +
    (shine ? `<g clip-path="url(#${clip})"><path data-part="shine" d="${SHINE}" fill="#fff" fill-opacity=".75"/></g>` : '') +
    (glint
      ? `<path d="${glint}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.4" stroke-linecap="round" filter="url(#{uid}-soft)"/>` +
        `<path d="${glint}" fill="none" stroke="#fff" stroke-width=".9" stroke-linecap="round"/>`
      : '')
  )
  // shapes with holes (even-odd): every copy of the outline, and its clip, uses the same rule
  return fillRule ? out.split(`d="${d}"`).join(`d="${d}" fill-rule="${fillRule}" clip-rule="${fillRule}"`) : out
}

/** Motion channel for the glass streak; ignores the Kick tuner so the sweep always crosses the glass. */
export const SHINE_MOTION = { part: 'shine', prop: 'x', from: -30, stiffness: 36, damping: 12, delay: 0.04, steady: true }

/** Pillow: a soft light from the top-left and a gentle shade at the bottom, over the solid shape. */
export const PILLOW_DEFS =
  '<radialGradient id="{uid}-hl" cx=".32" cy=".22" r=".75">' +
  '<stop offset="0" stop-color="#fff" stop-opacity=".6"/>' +
  '<stop offset=".6" stop-color="#fff" stop-opacity="0"/>' +
  '</radialGradient>' +
  '<linearGradient id="{uid}-sh" x1="0" y1="0" x2="0" y2="1">' +
  '<stop offset=".5" stop-color="#000" stop-opacity="0"/>' +
  '<stop offset="1" stop-color="#000" stop-opacity=".24"/>' +
  '</linearGradient>'

export const pillow = /*#__NO_SIDE_EFFECTS__*/ (d, fillRule) => {
  const fr = fillRule ? ` fill-rule="${fillRule}"` : ''
  return `<path d="${d}"${fr}/><path d="${d}"${fr} fill="url(#{uid}-hl)"/><path d="${d}"${fr} fill="url(#{uid}-sh)"/>`
}
