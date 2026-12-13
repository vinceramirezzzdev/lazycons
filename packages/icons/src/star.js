import { STROKE, DUO, GLASS_DEFS, PILLOW_DEFS, SHINE_MOTION, frost, pillow, ink, roundedPolygon, starPoints, sparkle } from './_kit.js'

const STAR = roundedPolygon(starPoints(12, 12.7, 9.8, 4.6), 1.1)
/** A smaller star for the outline, so a 1.8 stroke stays inside the grid. */
const STAR_LINE = roundedPolygon(starPoints(12, 12.7, 8.7, 4.1), 0.9)
const CORE = roundedPolygon(starPoints(12, 12.9, 4.2, 2), 0.5)
const SPARKS =
  `<g data-part="spark1" opacity="0"><path d="${sparkle(20.4, 4, 2.2)}"/></g>` +
  `<g data-part="spark2" opacity="0"><path d="${sparkle(3.6, 18.6, 1.7)}"/></g>`

/** Star: it rolls over lazily, puffs up, and two sparkles twinkle, one each side. */
export const star = {
  id: 'star',
  name: 'Star',
  category: 'social',
  tags: ['favorite', 'favourite', 'rate', 'bookmark', 'featured'],
  svg: {
    solid: `<g data-part="star"><path d="${STAR}"/></g>${SPARKS}`,
    outline: `<g data-part="star"><path ${STROKE} d="${STAR_LINE}"/></g>${SPARKS}`,
    duotone: `<g data-part="star"><path d="${STAR}" ${DUO}/><path d="${CORE}"/></g>${SPARKS}`,
    glass:
      `<defs>${GLASS_DEFS}</defs>` +
      `<g data-part="star">` +
      frost('star', STAR, { glint: 'M8.9 10.2L10.9 6.4', shine: true }) +
      `</g>` +
      `<g data-part="spark1" opacity="0">${ink(sparkle(20.4, 4, 2.2))}</g>` +
      `<g data-part="spark2" opacity="0">${ink(sparkle(3.6, 18.6, 1.7))}</g>`,
    pillow: `<defs>${PILLOW_DEFS}</defs><g data-part="star">${pillow(STAR)}</g>${SPARKS}`,
  },
  parts: {
    star: { pivot: [12, 13] },
    spark1: { pivot: [20.4, 4] },
    spark2: { pivot: [3.6, 18.6] },
  },
  motion: [
    { part: 'star', prop: 'rotate', from: -72, stiffness: 70, damping: 9.5 },
    { part: 'star', prop: 'scale', from: -0.25, stiffness: 300, damping: 10, hit: 'start' },
    ...[
      ['spark1', 0.1, 1.5],
      ['spark2', 0.2, 1.26],
    ].flatMap(([part, delay, pitch]) => [
      { part, prop: 'opacity', rest: 0, from: 1, stiffness: 55, damping: 15, delay, clamp: [0, 1] },
      { part, prop: 'scale', from: -0.8, stiffness: 260, damping: 12, delay, hit: { at: 'start', gain: 0.6, pitch } },
      { part, prop: 'rotate', kick: 40, stiffness: 120, damping: 14, delay },
    ]),
    SHINE_MOTION,
  ],
  sound: { material: 'chime', pitch: 1100, gain: 0.7 },
}
