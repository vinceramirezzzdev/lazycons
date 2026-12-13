import { STROKE, DUO, GLASS_DEFS, PILLOW_DEFS, SHINE_MOTION, circle, roundRect, frost, pillow, backShape, inkStroke } from './_kit.js'

const LID = roundRect(3.2, 5, 17.6, 2.6, 1.3)
const HANDLE =
  'M9 5.4V4.4C9 3.4 9.8 2.6 10.8 2.6H13.2C14.2 2.6 15 3.4 15 4.4V5.4H13.2V4.6C13.2 4.5 13.1 4.4 13 4.4H11' +
  'C10.9 4.4 10.8 4.5 10.8 4.6V5.4Z'
const CAN = 'M5.2 9H18.8L17.7 19.3C17.6 20.3 16.7 21.1 15.7 21.1H8.3C7.3 21.1 6.4 20.3 6.3 19.3Z'
const CAN_LINE = 'M6.1 9.9H17.9L16.9 19.2C16.8 19.8 16.3 20.2 15.7 20.2H8.3C7.7 20.2 7.2 19.8 7.1 19.2Z'
const SLOTS = 'M9.7 12V17.6M12 12V17.6M14.3 12V17.6'
const SLOT_STROKE = 'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"'
const LID_LINE = 'M4 6.3H20M9.8 6.3V4.6C9.8 4 10.2 3.6 10.8 3.6H13.2C13.8 3.6 14.2 4 14.2 4.6V6.3'
/** Solid styles cut the slots out of the can with a mask. */
const MASK =
  '<mask id="{uid}-m" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">' +
  `<rect width="24" height="24" fill="#fff"/><path d="${SLOTS}" stroke="#000" stroke-width="1.5" stroke-linecap="round"/>` +
  '</mask>'

/** Trash: the lid flips open lazily and drops shut with a tinny clank (two, as it bounces). */
export const trash = {
  id: 'trash',
  name: 'Trash',
  category: 'interface',
  tags: ['delete', 'remove', 'bin', 'garbage', 'discard'],
  svg: {
    solid:
      `<defs>${MASK}</defs><g data-part="can"><path d="${CAN}" mask="url(#{uid}-m)"/></g>` +
      `<g data-part="lid"><path d="${LID}"/><path d="${HANDLE}"/></g>`,
    outline:
      `<g data-part="can"><path ${STROKE} d="${CAN_LINE}"/><path ${SLOT_STROKE} d="${SLOTS}"/></g>` +
      `<g data-part="lid"><path ${STROKE} d="${LID_LINE}"/></g>`,
    duotone:
      `<g data-part="can"><path d="${CAN}" ${DUO}/><path ${SLOT_STROKE} d="${SLOTS}"/></g>` +
      `<g data-part="lid"><path d="${LID}"/><path d="${HANDLE}"/></g>`,
    glass:
      // a clear can with crumpled paper seen blurred inside, ink slots, and a smoked lid
      `<defs>${GLASS_DEFS}</defs>` +
      `<g data-part="can">` +
      frost('can', CAN, {
        seen: `<path d="${circle(10.6, 16.4, 3.2)}"/><path d="${circle(14.6, 14.6, 2.1)}"/>`,
        see: 0.75,
        glint: 'M7.4 11.2L7.9 16.4',
        shine: true,
      }) +
      inkStroke(SLOTS, 1.25) +
      `</g>` +
      `<g data-part="lid">${backShape(LID)}${backShape(HANDLE)}</g>`,
    pillow:
      `<defs>${PILLOW_DEFS}${MASK}</defs><g data-part="can"><g mask="url(#{uid}-m)">${pillow(CAN)}</g></g>` +
      `<g data-part="lid">${pillow(LID)}${pillow(HANDLE)}</g>`,
  },
  parts: {
    can: { pivot: [12, 21] },
    lid: { pivot: [20.6, 6.4] },
  },
  motion: [
    // the lid can't swing down into the can: it lands on it, bounces, and lands again
    { part: 'lid', prop: 'rotate', kick: -32, stiffness: 150, damping: 7, clamp: [-80, 0], hit: { at: 'cross', max: 2, floor: 0.3 } },
    { part: 'lid', prop: 'y', kick: -1.4, stiffness: 150, damping: 7, clamp: [-5, 0] },
    { part: 'can', prop: 'rotate', kick: 2.5, stiffness: 320, damping: 12, delay: 0.24 },
    SHINE_MOTION,
  ],
  sound: { material: 'tin', pitch: 700, gain: 0.8 },
}
