import { STROKE, DUO, GLASS_DEFS, PILLOW_DEFS, SHINE_MOTION, circle, backShape, holeMask, frost, pillow, ink } from './_kit.js'

const BODY =
  'M8.6 4.5H15.4C16 4.5 16.5 4.8 16.8 5.3L17.8 7H19C20.4 7 21.5 8.1 21.5 9.5V17.5C21.5 18.9 20.4 20 19 20H5C3.6 20 2.5 18.9 2.5 17.5V9.5C2.5 8.1 3.6 7 5 7H6.2L7.2 5.3C7.5 4.8 8 4.5 8.6 4.5Z'
/** The same body inset by 0.6 so a 1.8 stroke stays inside the grid. */
const BODY_LINE =
  'M8.9 5.1H15.1C15.6 5.1 16.1 5.4 16.4 5.8L17.4 7.5H18.6C19.9 7.5 20.9 8.5 20.9 9.8V17.2C20.9 18.5 19.9 19.5 18.6 19.5H5.4C4.1 19.5 3.1 18.5 3.1 17.2V9.8C3.1 8.5 4.1 7.5 5.4 7.5H6.6L7.6 5.8C7.9 5.4 8.4 5.1 8.9 5.1Z'
const HOLE = 'M12 8.6A4.6 4.6 0 1 0 12 17.8A4.6 4.6 0 1 0 12 8.6Z'
const DOT = circle(18.2, 9.8, 0.9)
const BODY_CUT = BODY + HOLE + DOT // even-odd: lens window and viewfinder dot are cut out
const LENS = circle(12, 13.2, 2.6)
/** Glass: a glass lens and viewfinder set into the dark body (the body is cut away under them). */
const GLASS_LENS = circle(12, 13.2, 4.6)
const GLASS_VF = circle(18.2, 9.8, 1.1)
const FLASH =
  '<g data-part="flash" opacity="0"><path d="M20 1.3Q20.35 3.15 22.2 3.5Q20.35 3.85 20 5.7Q19.65 3.85 17.8 3.5Q19.65 3.15 20 1.3Z"/></g>'

/** Camera: the body squashes like a shutter press, the lens irises in, a spark flashes top-right. */
export const camera = {
  id: 'camera',
  name: 'Camera',
  category: 'media',
  tags: ['photo', 'picture', 'snapshot', 'capture', 'shutter'],
  svg: {
    solid:
      `<g data-part="camera"><path fill-rule="evenodd" d="${BODY_CUT}"/><g data-part="lens"><path d="${LENS}"/></g></g>` + FLASH,
    outline:
      `<g data-part="camera"><path ${STROKE} d="${BODY_LINE}"/><path d="${circle(17.9, 10, 0.9)}"/>` +
      `<g data-part="lens"><path ${STROKE} d="${circle(12, 13.2, 3.4)}"/></g></g>` +
      FLASH,
    duotone:
      `<g data-part="camera"><path d="${BODY}" ${DUO}/><path d="${DOT}"/>` +
      `<g data-part="lens"><path d="${circle(12, 13.2, 3.6)}"/></g></g>` +
      FLASH,
    glass:
      // the lens hole follows the lens as it irises ("lenshole")
      `<defs>${GLASS_DEFS}${holeMask('{uid}-camhole', `<path data-part="lenshole" d="${GLASS_LENS}" fill="#000"/><path d="${GLASS_VF}" fill="#000"/>`)}</defs>` +
      `<g data-part="camera"><g mask="url(#{uid}-camhole)">${backShape(BODY)}</g>` +
      frost('vf', GLASS_VF, { seen: `<path d="${BODY}"/>`, see: 0.35 }) +
      `<g data-part="lens">` +
      frost('lens', GLASS_LENS, { seen: `<path d="${BODY}"/>`, see: 0.3, glint: 'M9.4 11.9c.4-1 1.2-1.7 2.2-1.9', shine: true }) +
      ink(circle(12, 13.2, 2)) +
      `<path d="${circle(11.3, 12.5, 0.55)}" fill="#fff" fill-opacity=".9"/>` +
      `</g></g>` +
      FLASH,
    pillow:
      `<defs>${PILLOW_DEFS}</defs>` +
      `<g data-part="camera">${pillow(BODY_CUT, 'evenodd')}<g data-part="lens">${pillow(LENS)}</g></g>` +
      FLASH,
  },
  parts: {
    camera: { pivot: [12, 20] },
    lens: { pivot: [12, 13.2] },
    flash: { pivot: [20, 3.5] },
    lenshole: { pivot: [12, 13.2] },
  },
  motion: [
    { part: 'camera', prop: 'scaleY', from: -0.1, stiffness: 420, damping: 13, hit: 'start' },
    { part: 'camera', prop: 'scaleX', from: 0.06, stiffness: 420, damping: 13 },
    { part: 'lens', prop: 'scale', from: -0.45, stiffness: 300, damping: 11, delay: 0.03 },
    { part: 'lenshole', prop: 'scale', follow: { of: 'lens' } }, // glass only
    { part: 'flash', prop: 'opacity', rest: 0, from: 1, stiffness: 60, damping: 16, delay: 0.06, clamp: [0, 1] },
    { part: 'flash', prop: 'scale', from: -0.7, stiffness: 260, damping: 12, delay: 0.06 },
    { part: 'flash', prop: 'rotate', kick: 45, stiffness: 120, damping: 14, delay: 0.06 },
    SHINE_MOTION,
  ],
  sound: { material: 'shutter', pitch: 1000, gain: 0.75 },
}
