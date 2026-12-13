import { STROKE, DUO, GLASS_DEFS, PILLOW_DEFS, SHINE_MOTION, circle, frost, pillow, ink } from './_kit.js'

/** The lens ring: an outer circle with the inner one cut out (even-odd). */
const RING = circle(10.5, 10.5, 7.2) + circle(10.5, 10.5, 5)
const DISC = circle(10.5, 10.5, 5.2)
const HANDLE = 'M14.6 16.6L16.6 14.6L21 19C21.55 19.55 21.55 20.45 21 21C20.45 21.55 19.55 21.55 19 21Z'
const HANDLE_LINE = 'M15.4 15.4L20 20'
const HANDLE_STROKE = STROKE.replace('stroke-width="1.8"', 'stroke-width="2.4"')

/** Search: the magnifier wanders in a lazy little loop, looking around, with a swish. */
export const search = {
  id: 'search',
  name: 'Search',
  category: 'interface',
  tags: ['search', 'find', 'magnifier', 'zoom', 'look'],
  svg: {
    solid: `<g data-part="glass"><path fill-rule="evenodd" d="${RING}"/><path d="${HANDLE}"/></g>`,
    outline:
      `<g data-part="glass"><path ${STROKE} d="${circle(10.5, 10.5, 6.3)}"/>` +
      `<path ${HANDLE_STROKE} d="${HANDLE_LINE}"/></g>`,
    duotone: `<g data-part="glass"><path d="${DISC}" ${DUO}/><path fill-rule="evenodd" d="${RING}"/><path d="${HANDLE}"/></g>`,
    glass:
      // the lens is the glass, the handle is ink
      `<defs>${GLASS_DEFS}</defs>` +
      `<g data-part="glass">` +
      frost('lens', circle(10.5, 10.5, 7), { glint: 'M6.4 9.6C6.7 7.7 8.1 6.3 10 6', shine: true }) +
      ink(HANDLE) +
      `</g>`,
    pillow: `<defs>${PILLOW_DEFS}</defs><g data-part="glass">${pillow(RING, 'evenodd')}${pillow(HANDLE)}</g>`,
  },
  parts: {
    glass: { pivot: [10.5, 10.5] },
  },
  motion: [
    { part: 'glass', prop: 'x', kick: 2.4, stiffness: 80, damping: 7, hit: 'start' },
    { part: 'glass', prop: 'y', kick: -1.8, stiffness: 120, damping: 7 },
    { part: 'glass', prop: 'rotate', kick: -14, stiffness: 130, damping: 8 },
    SHINE_MOTION,
  ],
  sound: { material: 'air', pitch: 1300, gain: 0.5 },
}
