import { STROKE, DUO, GLASS_DEFS, PILLOW_DEFS, SHINE_MOTION, circle, frost, pillow, ink, roundedPolygon, gearPoints } from './_kit.js'

const TOOTH_OFFSET = -Math.PI / 2 // a tooth straight up
const GEAR = roundedPolygon(gearPoints(12, 12, 10, 7.6, 8, TOOTH_OFFSET), 0.7)
const HUB = circle(12, 12, 3)
/** Gear with the hub hole (the circle runs the other way round, so it cuts a hole). */
const GEAR_CUT = GEAR + HUB
const GEAR_LINE = roundedPolygon(gearPoints(12, 12, 9.1, 6.9, 8, TOOTH_OFFSET), 0.6)

/** Settings: the gear turns one tooth over, slows down, and ticks into place. */
export const settings = {
  id: 'settings',
  name: 'Settings',
  category: 'interface',
  tags: ['settings', 'gear', 'cog', 'preferences', 'options'],
  svg: {
    solid: `<g data-part="gear"><path fill-rule="evenodd" d="${GEAR_CUT}"/></g>`,
    outline: `<g data-part="gear"><path ${STROKE} d="${GEAR_LINE}"/><path ${STROKE} d="${circle(12, 12, 2.7)}"/></g>`,
    duotone: `<g data-part="gear"><path d="${GEAR}" ${DUO}/><path d="${circle(12, 12, 3.3)}"/></g>`,
    glass:
      `<defs>${GLASS_DEFS}</defs>` +
      `<g data-part="gear">` +
      frost('gear', GEAR_CUT, { glint: 'M5.6 9.4C6.3 7.6 7.6 6.3 9.4 5.6', shine: true }) +
      ink(circle(12, 12, 1.7)) +
      `</g>`,
    pillow: `<defs>${PILLOW_DEFS}</defs><g data-part="gear">${pillow(GEAR_CUT, 'evenodd')}</g>`,
  },
  parts: {
    gear: { pivot: [12, 12] },
  },
  motion: [
    { part: 'gear', prop: 'rotate', from: -45, stiffness: 55, damping: 10.5, hit: 'start' },
    SHINE_MOTION,
  ],
  sound: { material: 'ratchet', pitch: 1000, gain: 1 },
}
