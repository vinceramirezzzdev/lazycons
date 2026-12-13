import { STROKE, DUO, GLASS_DEFS, PILLOW_DEFS, SHINE_MOTION, frost, pillow, scaleAbs } from './_kit.js'

const HEART =
  'M12 20.3C11.7 20.3 11.4 20.2 11.2 20C7.4 16.8 3 13.3 3 8.8C3 6.1 5.1 4 7.7 4C9.4 4 10.9 4.9 12 6.3' +
  'C13.1 4.9 14.6 4 16.3 4C18.9 4 21 6.1 21 8.8C21 13.3 16.6 16.8 12.8 20C12.6 20.2 12.3 20.3 12 20.3Z'
/** The same heart inset by about 0.9 so a 1.8 stroke stays inside the grid. */
const HEART_LINE =
  'M12 19.3C11.9 19.3 11.8 19.3 11.7 19.2C8 16.1 3.9 12.8 3.9 8.8C3.9 6.6 5.6 4.9 7.7 4.9C9.2 4.9 10.6 5.8 11.3 7.1' +
  'C11.6 7.6 12.4 7.6 12.7 7.1C13.4 5.8 14.8 4.9 16.3 4.9C18.4 4.9 20.1 6.6 20.1 8.8C20.1 12.8 16 16.1 12.3 19.2' +
  'C12.2 19.3 12.1 19.3 12 19.3Z'
/** Duotone: a small solid heart beating inside the light one. */
const CORE = scaleAbs(HEART, 0.42, 12, 12, 0, -0.2)
/** Glass: one clear heart, nothing inside. */
const GLASS_GLINT = 'M5.6 9.4C5.6 7.6 6.8 6.3 8.4 6.2'

/** Heart: a lazy "lub-dub". It swells, gives a second smaller beat and tilts a little. */
export const heart = {
  id: 'heart',
  name: 'Heart',
  category: 'social',
  tags: ['like', 'love', 'favorite', 'favourite', 'health'],
  svg: {
    solid: `<g data-part="heart"><path d="${HEART}"/></g>`,
    outline: `<g data-part="heart"><path ${STROKE} d="${HEART_LINE}"/></g>`,
    duotone: `<g data-part="heart"><path d="${HEART}" ${DUO}/><g data-part="core"><path d="${CORE}"/></g></g>`,
    glass:
      `<defs>${GLASS_DEFS}</defs>` +
      `<g data-part="heart">` +
      frost('heart', HEART, { glint: GLASS_GLINT, shine: true }) +
      `</g>`,
    pillow: `<defs>${PILLOW_DEFS}</defs><g data-part="heart">${pillow(HEART)}</g>`,
  },
  parts: {
    heart: { pivot: [12, 13] },
    core: { pivot: [12.6, 12] },
  },
  motion: [
    { part: 'heart', prop: 'scale', kick: 0.3, stiffness: 260, damping: 8, hit: { at: 'extremes', max: 2, floor: 0.35 } },
    { part: 'heart', prop: 'rotate', kick: -6, stiffness: 200, damping: 10 },
    { part: 'core', prop: 'scale', kick: 0.5, stiffness: 300, damping: 10, delay: 0.05 },
    SHINE_MOTION,
  ],
  sound: { material: 'pop', pitch: 420, gain: 0.7 },
}
