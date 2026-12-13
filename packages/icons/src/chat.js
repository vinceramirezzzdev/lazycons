import { STROKE, DUO, GLASS_DEFS, PILLOW_DEFS, SHINE_MOTION, circle, frost, pillow, ink } from './_kit.js'

const BUBBLE =
  'M12 3.5C6.8 3.5 2.8 7 2.8 11.4C2.8 13.6 3.8 15.6 5.4 17L4.6 20.2C4.5 20.7 5 21.1 5.4 20.9L9.1 19C10 19.2 11 19.3 12 19.3C17.2 19.3 21.2 15.8 21.2 11.4C21.2 7 17.2 3.5 12 3.5Z'
/** The same bubble inset by about 0.7 so a 1.8 stroke stays inside the grid. */
const BUBBLE_LINE =
  'M12 4.2C7.2 4.2 3.5 7.4 3.5 11.4C3.5 13.4 4.4 15.2 5.9 16.5L5.4 19.4C5.3 19.8 5.7 20.1 6 19.9L9.2 18.3C10.1 18.5 11 18.6 12 18.6C16.8 18.6 20.5 15.4 20.5 11.4C20.5 7.4 16.8 4.2 12 4.2Z'
const DOT_X = [8, 12, 16]
const dots = (r, attrs = '') =>
  DOT_X.map((x, i) => `<circle data-part="dot${i + 1}" cx="${x}" cy="11.4" r="${r}"${attrs}/>`).join('')
/** Solid styles cut the dots out of the bubble with a mask. */
const MASK =
  '<mask id="{uid}-m" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28">' +
  '<rect x="-2" y="-2" width="28" height="28" fill="#fff"/>' +
  dots(1.4, ' fill="#000"') +
  '</mask>'

/** Chat: the bubble puffs from its tail and the three "typing" dots hop one after another. */
export const chat = {
  id: 'chat',
  name: 'Chat',
  category: 'communication',
  tags: ['message', 'comment', 'typing', 'reply', 'conversation'],
  svg: {
    solid: `<defs>${MASK}</defs><g data-part="bubble"><path mask="url(#{uid}-m)" d="${BUBBLE}"/></g>`,
    outline: `<g data-part="bubble"><path ${STROKE} d="${BUBBLE_LINE}"/>${dots(1.15)}</g>`,
    duotone: `<g data-part="bubble"><path d="${BUBBLE}" ${DUO}/>${dots(1.4)}</g>`,
    glass:
      `<defs>${GLASS_DEFS}</defs>` +
      `<g data-part="bubble">` +
      frost('bubble', BUBBLE, { glint: 'M6.2 9.3c.8-1.9 2.6-3.2 4.8-3.5', shine: true }) +
      // ink dots (glossy black accents)
      DOT_X.map((x, i) => `<g data-part="dot${i + 1}">${ink(circle(x, 11.4, 1.5))}</g>`).join('') +
      '</g>',
    pillow: `<defs>${PILLOW_DEFS}${MASK}</defs><g data-part="bubble"><g mask="url(#{uid}-m)">${pillow(BUBBLE)}</g></g>`,
  },
  parts: {
    bubble: { pivot: [5, 20.5] },
    dot1: { pivot: [8, 11.4] },
    dot2: { pivot: [12, 11.4] },
    dot3: { pivot: [16, 11.4] },
  },
  motion: [
    { part: 'bubble', prop: 'scale', from: -0.08, stiffness: 320, damping: 12 },
    { part: 'bubble', prop: 'rotate', kick: -5, stiffness: 220, damping: 10 },
    ...DOT_X.map((_, i) => ({
      part: `dot${i + 1}`,
      prop: 'y',
      kick: -2.4,
      stiffness: 260,
      damping: 13,
      delay: 0.04 + i * 0.08,
      hit: { at: 'start', pitch: [1, 1.19, 1.41][i] },
    })),
    SHINE_MOTION,
  ],
  sound: { material: 'bubble', pitch: 560, gain: 0.65 },
}
