import { STROKE, DUO, GLASS_DEFS, PILLOW_DEFS, SHINE_MOTION, circle, holeMask, frost, pillow, ink } from './_kit.js'

const DOME =
  'M12 4.2C8.7 4.2 6.2 6.8 6.2 10.2V13.6L4.6 16C4.2 16.6 4.6 17.4 5.3 17.4H18.7C19.4 17.4 19.8 16.6 19.4 16L17.8 13.6V10.2C17.8 6.8 15.3 4.2 12 4.2Z'
const KNOB = circle(12, 3.3, 1.5)
const CLAPPER = 'M9.8 18.6h4.4a2.2 2.2 0 0 1-4.4 0Z'
/** Glass: a larger knob and clapper that tuck behind the dome, so they show through it. */
const GLASS_KNOB = circle(12, 3.8, 2)
const GLASS_CLAPPER = circle(12, 17.6, 2.8)

/** Bell: swings from its top; the clapper lags behind and rings at each end of the swing. */
export const bell = {
  id: 'bell',
  name: 'Bell',
  category: 'communication',
  tags: ['notification', 'alert', 'reminder', 'ring', 'alarm'],
  svg: {
    solid:
      `<g data-part="body"><path d="${KNOB}"/><path d="${DOME}"/></g>` +
      `<g data-part="clapper"><path d="${CLAPPER}"/></g>`,
    outline:
      `<g ${STROKE}>` +
      `<g data-part="body"><path d="M12 2.3v1.9"/><path d="${DOME}"/></g>` +
      `<g data-part="clapper"><path d="M9.9 19.5a2.1 2.1 0 0 0 4.2 0"/></g>` +
      `</g>`,
    duotone:
      `<g data-part="body"><path d="${DOME}" ${DUO}/><rect x="4.4" y="15.7" width="15.2" height="1.7" rx=".85"/><path d="${KNOB}"/></g>` +
      `<g data-part="clapper"><path d="${CLAPPER}"/></g>`,
    glass:
      // The clapper hangs behind the glass: it is cut away under the dome by a hole that follows the
      // dome's swing ("hole"), and seen blurred through the dome by a copy that follows the clapper ("ghost").
      `<defs>${GLASS_DEFS}${holeMask('{uid}-bellhole', `<path data-part="hole" d="${DOME}" fill="#000"/>`)}</defs>` +
      `<g data-part="clapper"><g mask="url(#{uid}-bellhole)">${ink(GLASS_CLAPPER)}</g></g>` +
      `<g data-part="body">` +
      frost('dome', DOME, {
        behind: [GLASS_KNOB],
        seen: `<path data-part="ghost" d="${GLASS_CLAPPER}"/>`,
        see: 0.85,
        glint: 'M8.6 10.6C8.6 8.6 9.8 7 11.5 6.6',
        shine: true,
      }) +
      `</g>`,
    pillow:
      `<defs>${PILLOW_DEFS}</defs>` +
      `<g data-part="body">${pillow(KNOB)}${pillow(DOME)}</g>` +
      `<g data-part="clapper">${pillow(CLAPPER)}</g>`,
  },
  parts: {
    body: { pivot: [12, 3.3] },
    clapper: { pivot: [12, 3.3] },
    ghost: { pivot: [12, 3.3] },
    hole: { pivot: [12, 3.3] },
  },
  motion: [
    { part: 'body', prop: 'rotate', kick: 22, stiffness: 150, damping: 6.5, hit: { at: 'extremes', max: 2, floor: 0.3 } }, // exactly two rings: ding–dong
    { part: 'clapper', prop: 'rotate', kick: 28, stiffness: 150, damping: 6, delay: 0.05 },
    // glass only: the ghost sits inside the swinging body, so it turns by (clapper − body)
    { part: 'ghost', prop: 'rotate', follow: { of: 'clapper', minus: 'body' } },
    // glass only: the hole sits inside the clapper's mask, so it turns by (body − clapper)
    { part: 'hole', prop: 'rotate', follow: { of: 'body', minus: 'clapper' } },
    SHINE_MOTION,
  ],
  sound: { material: 'metal', pitch: 1480, gain: 0.9 },
}
