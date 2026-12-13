import { STROKE, DUO, GLASS_DEFS, PILLOW_DEFS, SHINE_MOTION, roundRect, holeMask, frost, pillow, backShape, ink } from './_kit.js'

const BODY = roundRect(4.5, 10, 15, 11, 3.2)
const BODY_LINE = roundRect(5.4, 10.9, 13.2, 9.2, 2.6)
/** The shackle as a filled U, so every style (and the glass ghost) can use the same shape. */
const SHACKLE =
  'M6.9 10.6V7.6C6.9 4.8 9.2 2.5 12 2.5C14.8 2.5 17.1 4.8 17.1 7.6V10.6H14.9V7.6C14.9 6 13.6 4.7 12 4.7' +
  'C10.4 4.7 9.1 6 9.1 7.6V10.6Z'
const SHACKLE_LINE = 'M8 10.9V7.6C8 5.4 9.8 3.6 12 3.6C14.2 3.6 16 5.4 16 7.6V10.9'
const KEYHOLE =
  'M12 12.9C12.9 12.9 13.6 13.6 13.6 14.5C13.6 15.1 13.3 15.6 12.8 15.9V17.6C12.8 18 12.4 18.4 12 18.4' +
  'C11.6 18.4 11.2 18 11.2 17.6V15.9C10.7 15.6 10.4 15.1 10.4 14.5C10.4 13.6 11.1 12.9 12 12.9Z'
const MASK =
  '<mask id="{uid}-m" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">' +
  `<rect width="24" height="24" fill="#fff"/><path d="${KEYHOLE}" fill="#000"/>` +
  '</mask>'

/** Lock: the shackle pops up, the key turns, and the shackle clicks home again. */
export const lock = {
  id: 'lock',
  name: 'Lock',
  category: 'security',
  tags: ['lock', 'secure', 'password', 'privacy', 'protected'],
  svg: {
    solid:
      `<defs>${MASK}</defs><g data-part="shackle"><path d="${SHACKLE}"/></g>` +
      `<path d="${BODY}" mask="url(#{uid}-m)"/>`,
    outline:
      `<g data-part="shackle"><path ${STROKE} d="${SHACKLE_LINE}"/></g>` +
      `<path ${STROKE} d="${BODY_LINE}"/><g data-part="key"><path d="${KEYHOLE}"/></g>`,
    duotone:
      `<g data-part="shackle"><path d="${SHACKLE}"/></g>` +
      `<path d="${BODY}" ${DUO}/><g data-part="key"><path d="${KEYHOLE}"/></g>`,
    glass:
      // The smoked shackle slides behind the glass body: cut away under it, seen blurred through it ("ghost").
      `<defs>${GLASS_DEFS}${holeMask('{uid}-lockhole', `<path d="${BODY}" fill="#000"/>`)}</defs>` +
      `<g mask="url(#{uid}-lockhole)"><g data-part="shackle">${backShape(SHACKLE)}</g></g>` +
      frost('lock', BODY, {
        seen: `<path data-part="ghost" d="${SHACKLE}"/>`,
        see: 0.9,
        glint: 'M6.6 14.2C6.6 13 7.5 12.1 8.7 12.1',
        shine: true,
      }) +
      `<g data-part="key">${ink(KEYHOLE)}</g>`,
    pillow:
      `<defs>${PILLOW_DEFS}${MASK}</defs><g data-part="shackle">${pillow(SHACKLE)}</g>` +
      `<g mask="url(#{uid}-m)">${pillow(BODY)}</g>`,
  },
  parts: {
    shackle: { pivot: [12, 10.6] },
    ghost: { pivot: [12, 10.6] },
    key: { pivot: [12, 15.2] },
  },
  motion: [
    // up and back down; it can't sink into the body, so it lands, and the latch clicks
    { part: 'shackle', prop: 'y', kick: -2.6, stiffness: 170, damping: 9, clamp: [-6, 0], hit: { at: 'cross', max: 1 } },
    { part: 'ghost', prop: 'y', follow: { of: 'shackle' }, clamp: [-6, 0] },
    { part: 'key', prop: 'rotate', kick: 30, stiffness: 200, damping: 10, delay: 0.03 },
    SHINE_MOTION,
  ],
  sound: { material: 'latch', pitch: 900, gain: 1.1 },
}
