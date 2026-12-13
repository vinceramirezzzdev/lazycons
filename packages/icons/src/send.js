import { STROKE, DUO, GLASS_DEFS, PILLOW_DEFS, SHINE_MOTION, frost, pillow, inkStroke } from './_kit.js'

const PLANE = 'M20.7 3.3L3.7 10.1C2.9 10.4 2.9 11.5 3.7 11.8L9.9 14.1L12.2 20.3C12.5 21.1 13.6 21.1 13.9 20.3Z'
const PLANE_LINE = 'M19.3 4.7L4.6 10.9L10.6 13.4L13.1 19.4Z'
const FOLD = 'M20.2 3.8L9.9 14.1'
const FOLD_LINE = 'M19.3 4.7L10.6 13.4'
/** Duotone: the near wing is solid, the far wing light. */
const WING = 'M20.7 3.3L9.9 14.1L12.2 20.3C12.5 21.1 13.6 21.1 13.9 20.3Z'
const TRAIL = 'M3.5 20.5L6 18M2.8 16.6L4.2 15.2M7.6 21.3L8.8 20.1'
const TRAIL_STROKE = 'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"'
const MASK =
  '<mask id="{uid}-m" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">' +
  `<rect width="24" height="24" fill="#fff"/><path d="${FOLD}" stroke="#000" stroke-width="1.4" stroke-linecap="round"/>` +
  '</mask>'
const trail = (inner) => `<g data-part="trail" opacity="0">${inner}</g>`

/** Send: the paper plane takes off to the top-right, leaves a little trail, and glides back. */
export const send = {
  id: 'send',
  name: 'Send',
  category: 'communication',
  tags: ['send', 'share', 'submit', 'paper plane', 'message'],
  svg: {
    solid: `<defs>${MASK}</defs><g data-part="plane"><path d="${PLANE}" mask="url(#{uid}-m)"/></g>` + trail(`<path ${TRAIL_STROKE} d="${TRAIL}"/>`),
    outline:
      `<g data-part="plane"><path ${STROKE} d="${PLANE_LINE}"/><path ${STROKE} d="${FOLD_LINE}"/></g>` +
      trail(`<path ${TRAIL_STROKE} d="${TRAIL}"/>`),
    duotone: `<g data-part="plane"><path d="${PLANE}" ${DUO}/><path d="${WING}"/></g>` + trail(`<path ${TRAIL_STROKE} d="${TRAIL}"/>`),
    glass:
      // a clear plane; the fold is an ink line
      `<defs>${GLASS_DEFS}</defs>` +
      `<g data-part="plane">` +
      frost('plane', PLANE, { glint: 'M6.2 10.4L10.8 8.6', shine: true }) +
      inkStroke(FOLD, 1.2) +
      `</g>` +
      trail(inkStroke(TRAIL, 1.4)),
    pillow: `<defs>${PILLOW_DEFS}${MASK}</defs><g data-part="plane"><g mask="url(#{uid}-m)">${pillow(PLANE)}</g></g>` + trail(`<path ${TRAIL_STROKE} d="${TRAIL}"/>`),
  },
  parts: {
    plane: { pivot: [12, 12] },
    trail: { pivot: [5.5, 18.5] },
  },
  motion: [
    { part: 'plane', prop: 'x', kick: 4.2, stiffness: 110, damping: 8.5, hit: 'start' },
    { part: 'plane', prop: 'y', kick: -4.2, stiffness: 110, damping: 8.5 },
    { part: 'plane', prop: 'rotate', kick: -8, stiffness: 150, damping: 9 },
    { part: 'plane', prop: 'scale', kick: -0.18, stiffness: 200, damping: 10 },
    { part: 'trail', prop: 'opacity', rest: 0, from: 1, stiffness: 45, damping: 13, delay: 0.04, clamp: [0, 1] },
    { part: 'trail', prop: 'x', kick: -2, stiffness: 120, damping: 10, delay: 0.04 },
    { part: 'trail', prop: 'y', kick: 2, stiffness: 120, damping: 10, delay: 0.04 },
    SHINE_MOTION,
  ],
  sound: { material: 'air', pitch: 900, gain: 0.7 },
}
