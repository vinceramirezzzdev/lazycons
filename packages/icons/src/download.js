import { STROKE, DUO, GLASS_DEFS, PILLOW_DEFS, SHINE_MOTION, holeMask, frost, pillow, ink } from './_kit.js'

/** An inbox-like tray with a dip in the middle where things land. */
const TRAY = 'M3 13.5H7.3L8.9 15.8H15.1L16.7 13.5H21V17.8C21 19.3 19.8 20.5 18.3 20.5H5.7C4.2 20.5 3 19.3 3 17.8Z'
const TRAY_LINE = 'M3.9 14.4V17.6C3.9 18.7 4.8 19.6 5.9 19.6H18.1C19.2 19.6 20.1 18.7 20.1 17.6V14.4'
const ARROW =
  'M12 2.8C12.6 2.8 13.1 3.3 13.1 3.9V10.9L15.4 8.6C15.8 8.2 16.5 8.2 16.9 8.6C17.3 9 17.3 9.7 16.9 10.1L12.8 14.2' +
  'C12.4 14.6 11.6 14.6 11.2 14.2L7.1 10.1C6.7 9.7 6.7 9 7.1 8.6C7.5 8.2 8.2 8.2 8.6 8.6L10.9 10.9V3.9C10.9 3.3 11.4 2.8 12 2.8Z'
const ARROW_LINE = 'M12 3.8V13.2M8 9.4L12 13.4L16 9.4'

/** Download: the arrow drops into the tray, sinks in a little and bobs back up. */
export const download = {
  id: 'download',
  name: 'Download',
  category: 'interface',
  tags: ['download', 'save', 'import', 'get', 'arrow'],
  svg: {
    solid: `<path d="${TRAY}"/><g data-part="arrow"><path d="${ARROW}"/></g>`,
    outline: `<path ${STROKE} d="${TRAY_LINE}"/><g data-part="arrow"><path ${STROKE} d="${ARROW_LINE}"/></g>`,
    duotone: `<path d="${TRAY}" ${DUO}/><g data-part="arrow"><path d="${ARROW}"/></g>`,
    glass:
      // The ink arrow drops behind the clear tray: cut away under it, seen blurred through it ("ghost").
      `<defs>${GLASS_DEFS}${holeMask('{uid}-trayhole', `<path d="${TRAY}" fill="#000"/>`)}</defs>` +
      `<g mask="url(#{uid}-trayhole)"><g data-part="arrow">${ink(ARROW)}</g></g>` +
      frost('tray', TRAY, {
        seen: `<path data-part="ghost" d="${ARROW}"/>`,
        see: 1,
        glint: 'M4.6 15.6V17.4',
        shine: true,
      }),
    pillow: `<defs>${PILLOW_DEFS}</defs>${pillow(TRAY)}<g data-part="arrow">${pillow(ARROW)}</g>`,
  },
  parts: {
    arrow: { pivot: [12, 8.6] },
    ghost: { pivot: [12, 8.6] },
  },
  motion: [
    { part: 'arrow', prop: 'y', kick: 3.4, stiffness: 190, damping: 9, hit: 'start' },
    { part: 'ghost', prop: 'y', follow: { of: 'arrow' } },
    { part: 'arrow', prop: 'scaleY', kick: 0.08, stiffness: 260, damping: 10, delay: 0.06 },
    { part: 'ghost', prop: 'scaleY', follow: { of: 'arrow' } },
    SHINE_MOTION,
  ],
  sound: { material: 'drop', pitch: 700, gain: 0.8 },
}
