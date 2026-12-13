import { STROKE, DUO, GLASS_DEFS, PILLOW_DEFS, SHINE_MOTION, roundRect, frost, pillow, inkStroke } from './_kit.js'

const BOX = roundRect(3, 3, 18, 18, 5.5)
const CHECK = 'M7.6 12.4L10.6 15.3L16.4 9.2'
/** pathLength=1 with a "1 2" dash lets the tick draw in from dash-offset 1 → 0 without a stray cap dot. */
const tick = (stroke, width, d = CHECK) =>
  `<path data-part="check" d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" ` +
  'stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="0"/>'
/** Solid styles cut the tick out of the box with a mask. */
const MASK =
  '<mask id="{uid}-m" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">' +
  '<rect width="24" height="24" fill="#fff"/>' +
  tick('#000', 2.3) +
  '</mask>'

/** Checkbox: the box squishes, then the tick draws itself in. */
export const checkbox = {
  id: 'checkbox',
  name: 'Checkbox',
  category: 'interface',
  tags: ['check', 'done', 'complete', 'task', 'tick', 'todo'],
  svg: {
    solid: `<defs>${MASK}</defs><g data-part="box"><path d="${BOX}" mask="url(#{uid}-m)"/></g>`,
    outline: `<g data-part="box"><path ${STROKE} d="${roundRect(3.9, 3.9, 16.2, 16.2, 4.6)}"/>${tick('currentColor', 1.8)}</g>`,
    duotone: `<g data-part="box"><path d="${BOX}" ${DUO}/>${tick('currentColor', 2.3)}</g>`,
    glass:
      `<defs>${GLASS_DEFS}</defs>` +
      `<g data-part="box">` +
      frost('tile', BOX, { glint: 'M5.6 9.6c0-2.2 1.6-4 4-4', shine: true }) +
      // an ink tick (a glossy black accent); the group carries the dash offset so all its strokes draw in together
      `<g data-part="check" stroke-dashoffset="0">` +
      inkStroke(CHECK, 2.3, ' pathLength="1" stroke-dasharray="1 2"') +
      `</g></g>`,
    pillow: `<defs>${PILLOW_DEFS}${MASK}</defs><g data-part="box"><g mask="url(#{uid}-m)">${pillow(BOX)}</g></g>`,
  },
  parts: {
    box: { pivot: [12, 12] },
    check: { pivot: [12, 12] },
  },
  motion: [
    { part: 'box', prop: 'scale', from: -0.16, stiffness: 380, damping: 12, hit: 'start' },
    {
      part: 'check',
      prop: 'dash',
      from: 1,
      stiffness: 180,
      damping: 24,
      delay: 0.08,
      clamp: [0, 1],
      hit: { at: 'start', gain: 0.55, pitch: 1.6 },
    },
    SHINE_MOTION,
  ],
  sound: { material: 'wood', pitch: 520, gain: 0.55 },
}
