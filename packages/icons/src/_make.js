/*
 * Icon factory: describe an icon once as layers of shapes, and get all five styles.
 *
 * A layer (one moving part, one <g data-part>):
 *   part     name of the part (motion targets it); several layers may share no name
 *   shape    filled silhouette, closed path(s), absolute or relative commands
 *   rule     'evenodd' when the shape has holes
 *   line     silhouette for the outline style (defaults to shape; inset it ~0.9 if it touches the grid edge)
 *   marks    detail strokes (windows, seams). Cut out of filled shapes, drawn as lines elsewhere
 *   dots     small filled details. Cut out of filled shapes, filled elsewhere, glossy ink on glass
 *   lines    open strokes that stay strokes in every style (rays, strings, motion lines)
 *   w        width of `lines` (default 1.8) · mw width of `marks` (default 1.5)
 *   accent   a small solid piece: full strength in duotone, glossy ink on glass (not frosted)
 *   glint    path of the glass highlight (optional)
 *   hidden   starts invisible (sparks, puffs): animate its opacity in
 *
 * root: optional part that wraps every layer (the whole icon moves as one, layers move inside it).
 * pivots: { part: [x, y] }, default [12, 12].
 * Glass recipe: clear frosted shapes + minimal glossy black ink. Nothing decorative behind.
 */
import { STROKE, DUO, GLASS_DEFS, PILLOW_DEFS, SHINE_MOTION, frost, pillow, ink, inkStroke } from './_kit.js'

const stroke = (d, w) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const fr = (rule) => (rule ? ` fill-rule="${rule}"` : '')

/** A mask that cuts a layer's marks and dots out of its filled shape. */
const knockout = (id, L) =>
  `<mask id="${id}" maskUnits="userSpaceOnUse" x="-6" y="-6" width="36" height="36">` +
  `<rect x="-6" y="-6" width="36" height="36" fill="#fff"/>` +
  (L.marks ? `<path d="${L.marks}" fill="none" stroke="#000" stroke-width="${L.mw ?? 1.5}" stroke-linecap="round" stroke-linejoin="round"/>` : '') +
  (L.dots ? `<path d="${L.dots}" fill="#000"/>` : '') +
  `</mask>`

function render(variant, layers, root) {
  let defs = variant === 'glass' ? GLASS_DEFS : variant === 'pillow' ? PILLOW_DEFS : ''
  let shined = false
  const body = layers
    .map((L, i) => {
      const cut = L.shape && (L.marks || L.dots)
      const maskId = `{uid}-k${i}`
      if (cut && variant !== 'outline' && variant !== 'duotone') defs += knockout(maskId, L)
      const masked = (inner) => (cut ? `<g mask="url(#${maskId})">${inner}</g>` : inner)
      const w = L.w ?? 1.8
      const mw = L.mw ?? 1.5
      let s = ''
      if (variant === 'solid') {
        if (L.shape) s += masked(`<path d="${L.shape}"${fr(L.rule)}/>`)
        if (L.lines) s += stroke(L.lines, w)
      } else if (variant === 'outline') {
        if (L.shape) s += `<path ${STROKE} d="${L.line ?? L.shape}"/>`
        if (L.marks) s += stroke(L.marks, mw)
        if (L.dots) s += `<path d="${L.dots}"/>`
        if (L.lines) s += stroke(L.lines, w)
      } else if (variant === 'duotone') {
        if (L.shape) s += `<path d="${L.shape}"${fr(L.rule)}${L.accent ? '' : ` ${DUO}`}/>`
        if (L.marks) s += stroke(L.marks, mw)
        if (L.dots) s += `<path d="${L.dots}"/>`
        if (L.lines) s += stroke(L.lines, w)
      } else if (variant === 'glass') {
        if (L.shape && L.accent) s += masked(ink(L.shape, L.rule))
        else if (L.shape) {
          s += frost(`${L.part ?? 'l'}${i}`, L.shape, { glint: L.glint ?? '', shine: !shined, fillRule: L.rule ?? '' })
          shined = true
          if (L.marks) s += inkStroke(L.marks, mw + 0.2)
          if (L.dots) s += ink(L.dots)
        }
        if (L.lines) s += inkStroke(L.lines, w)
      } else {
        if (L.shape) s += masked(pillow(L.shape, L.rule))
        if (L.lines) s += stroke(L.lines, w)
      }
      const attrs = (L.part ? ` data-part="${L.part}"` : '') + (L.hidden ? ' opacity="0"' : '')
      return attrs ? `<g${attrs}>${s}</g>` : s
    })
    .join('')
  return (defs ? `<defs>${defs}</defs>` : '') + (root ? `<g data-part="${root}">${body}</g>` : body)
}

/*#__NO_SIDE_EFFECTS__*/
export function make({ id, name, category = 'misc', tags = [], root, layers, pivots = {}, motion, sound }) {
  const svg = {}
  for (const v of ['solid', 'outline', 'duotone', 'glass', 'pillow']) svg[v] = render(v, layers, root)
  const names = [root, ...layers.map((L) => L.part)].filter(Boolean)
  const parts = Object.fromEntries(names.map((p) => [p, { pivot: pivots[p] ?? [12, 12] }]))
  return { id, name, category, tags, svg, parts, motion: [...motion, SHINE_MOTION], sound }
}

/*
 * Motion presets. Each returns one channel; `o` overrides anything (delay, hit, stiffness, ...).
 * Every icon needs at least one channel with a `hit` so it makes a sound.
 */
export const M = {
  /** Squash and grow back (scale from smaller/bigger). */
  pop: (part, from = -0.2, o = {}) => ({ part, prop: 'scale', from, stiffness: 320, damping: 11, ...o }),
  /** Swing around the pivot. */
  swing: (part, kick = 14, o = {}) => ({ part, prop: 'rotate', kick, stiffness: 150, damping: 7, ...o }),
  /** Turn from an angle back to rest. */
  spin: (part, from = -90, o = {}) => ({ part, prop: 'rotate', from, stiffness: 60, damping: 10, ...o }),
  /** Hop up (negative) or drop (positive) and come back. */
  hop: (part, kick = -3, o = {}) => ({ part, prop: 'y', kick, stiffness: 200, damping: 9, ...o }),
  /** Slide sideways and come back. */
  nudge: (part, kick = 3, o = {}) => ({ part, prop: 'x', kick, stiffness: 200, damping: 9, ...o }),
  /** Start offset and settle (y). */
  fromY: (part, from = -4, o = {}) => ({ part, prop: 'y', from, stiffness: 160, damping: 10, ...o }),
  /** Start offset and settle (x). */
  fromX: (part, from = -4, o = {}) => ({ part, prop: 'x', from, stiffness: 160, damping: 10, ...o }),
  /** Fade in, then out again (for hidden layers). */
  flash: (part, o = {}) => ({ part, prop: 'opacity', rest: 0, from: 1, stiffness: 50, damping: 14, clamp: [0, 1], ...o }),
  /** Show a hidden layer and keep it fading slowly. */
  appear: (part, o = {}) => ({ part, prop: 'opacity', rest: 0, from: 1, stiffness: 30, damping: 12, clamp: [0, 1], ...o }),
  /** Stretch on one axis. */
  stretchY: (part, from = -0.3, o = {}) => ({ part, prop: 'scaleY', from, stiffness: 260, damping: 10, ...o }),
  stretchX: (part, from = -0.3, o = {}) => ({ part, prop: 'scaleX', from, stiffness: 260, damping: 10, ...o }),
  /** Draw a stroke in (needs pathLength="1" stroke-dasharray="1 2" on the paths; see checkbox). */
  draw: (part, o = {}) => ({ part, prop: 'dash', from: 1, stiffness: 180, damping: 24, clamp: [0, 1], ...o }),
}

/** Hit shorthands. */
export const H = {
  start: 'start',
  /** At each end of a swing (bells, pendulums). */
  ends: (max = 2, floor = 0.3) => ({ at: 'extremes', max, floor }),
  /** When it lands back through rest (lids, latches). */
  land: (max = 1, floor = 0.3) => ({ at: 'cross', max, floor }),
  at: (o) => ({ at: 'start', ...o }),
}
