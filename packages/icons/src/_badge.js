/*
 * Badges: any icon plus a small round badge in its bottom-right corner (folder + plus, bell + check…).
 * The base icon keeps its own drawing, parts, motion and sound; a ring is cut out of it where the
 * badge sits, and the badge pops in a moment later with a higher-pitched hit of the same material.
 * Every badge is drawn in all five styles, so a badged icon has all five too.
 */
import { DUO, pillow, ink, circle } from './_kit.js'

const CX = 18.4
const CY = 18.4
const R = 5.1 // the badge
const CUT = 6.6 // the gap cut out of the base around it

/** Symbols drawn as strokes inside the badge, centred on (CX, CY). */
export const BADGES = {
  plus: { name: 'plus', d: 'M18.4 16.1V20.7M16.1 18.4H20.7', motion: [{ prop: 'rotate', from: -90, stiffness: 120, damping: 11 }] },
  minus: { name: 'minus', d: 'M16.1 18.4H20.7', motion: [{ prop: 'scaleX', from: -0.8, stiffness: 260, damping: 11 }] },
  check: { name: 'check', d: 'M16.2 18.5L17.7 20L20.6 17', motion: [{ prop: 'rotate', from: -25, stiffness: 200, damping: 9 }] },
  x: { name: 'x', d: 'M16.7 16.7L20.1 20.1M20.1 16.7L16.7 20.1', motion: [{ prop: 'rotate', from: 60, stiffness: 140, damping: 10 }] },
  up: { name: 'up', d: 'M18.4 20.7V16.2M16.4 18.1L18.4 16.1L20.4 18.1', motion: [{ prop: 'y', from: 3, stiffness: 220, damping: 10 }] },
  down: { name: 'down', d: 'M18.4 16.1V20.6M16.4 18.7L18.4 20.7L20.4 18.7', motion: [{ prop: 'y', from: -3, stiffness: 220, damping: 10 }] },
  clock: { name: 'clock', d: 'M18.4 16.3V18.6L19.9 19.6', motion: [{ prop: 'rotate', from: -120, stiffness: 70, damping: 10 }] },
  alert: { name: 'alert', d: 'M18.4 16.2V18.8M18.4 20.6V20.65', motion: [{ prop: 'rotate', kick: 30, stiffness: 400, damping: 6 }] },
  question: {
    name: 'question',
    d: 'M17.1 17.3C17.1 16.6 17.7 16.1 18.4 16.1C19.1 16.1 19.7 16.6 19.7 17.3C19.7 18.2 18.4 18.3 18.4 19.2M18.4 20.65V20.7',
    motion: [{ prop: 'rotate', kick: -24, stiffness: 160, damping: 6 }],
  },
  search: {
    name: 'search',
    d: 'M16.3 17.9A1.6 1.6 0 1 0 19.5 17.9A1.6 1.6 0 1 0 16.3 17.9ZM19.1 19.2L20.5 20.6',
    motion: [{ prop: 'x', kick: 1.6, stiffness: 160, damping: 7 }],
  },
  // `f` is a filled shape, `d` a stroke; a badge may have either or both
  heart: {
    name: 'heart',
    f: 'M18.4 20.9C16.3 19.6 15.8 18.4 15.8 17.5C15.8 16.6 16.5 15.9 17.3 15.9C17.8 15.9 18.2 16.2 18.4 16.6C18.6 16.2 19 15.9 19.5 15.9C20.3 15.9 21 16.6 21 17.5C21 18.4 20.5 19.6 18.4 20.9Z',
    motion: [{ prop: 'scale', kick: 0.35, stiffness: 300, damping: 7 }],
  },
  star: {
    name: 'star',
    f: 'M18.40 15.90L19.08 17.72L21.02 17.80L19.49 19.01L20.02 20.87L18.40 19.80L16.78 20.87L17.31 19.01L15.78 17.80L17.72 17.72Z',
    motion: [{ prop: 'rotate', from: -72, stiffness: 150, damping: 10 }],
  },
  bolt: { name: 'bolt', f: 'M19 15.7L16.5 18.9H18.2L17.8 21.1L20.3 17.9H18.6Z', motion: [{ prop: 'y', from: -2.4, stiffness: 320, damping: 9 }] },
  play: { name: 'play', f: 'M17.3 16.3Q17.3 15.9 17.7 16.1L20.5 18.1Q20.9 18.4 20.5 18.7L17.7 20.7Q17.3 20.9 17.3 20.5Z', motion: [{ prop: 'x', from: -2, stiffness: 220, damping: 9 }] },
  pause: { name: 'pause', d: 'M17.3 16.6V20.2M19.5 16.6V20.2', motion: [{ prop: 'scaleY', from: -0.6, stiffness: 260, damping: 10 }] },
  refresh: {
    name: 'refresh',
    d: 'M20.2 17.3A2.1 2.1 0 1 0 20.2 19.5M20.5 15.9V17.5H18.9',
    motion: [{ prop: 'rotate', from: -200, stiffness: 70, damping: 11 }],
  },
  lock: {
    name: 'lock',
    d: 'M17.2 18.4V17.4A1.2 1.2 0 0 1 19.6 17.4V18.4',
    f: 'M16.9 18.1H19.9Q20.6 18.1 20.6 18.8V20.5Q20.6 21.2 19.9 21.2H16.9Q16.2 21.2 16.2 20.5V18.8Q16.2 18.1 16.9 18.1Z',
    motion: [{ prop: 'rotate', kick: 22, stiffness: 380, damping: 7 }],
  },
  info: { name: 'info', d: 'M18.4 18.2V20.6M18.4 16.2V16.25', motion: [{ prop: 'y', from: -2.5, stiffness: 240, damping: 9 }] },
  ban: {
    name: 'ban',
    d: 'M16.4 18.4A2 2 0 1 0 20.4 18.4A2 2 0 1 0 16.4 18.4ZM17 19.8L19.8 17',
    motion: [{ prop: 'rotate', from: -90, stiffness: 140, damping: 10 }],
  },
  user: {
    name: 'user',
    f: 'M17.2 17.1A1.2 1.2 0 1 0 19.6 17.1A1.2 1.2 0 1 0 17.2 17.1ZM16.1 21.1C16.1 19.8 17.1 18.9 18.4 18.9C19.7 18.9 20.7 19.8 20.7 21.1Z',
    motion: [{ prop: 'y', from: 2.4, stiffness: 240, damping: 9 }],
  },
  edit: { name: 'edit', f: 'M16.1 20.7L16.4 19.3L19.4 16.3L20.5 17.4L17.5 20.4Z', motion: [{ prop: 'rotate', kick: -24, stiffness: 260, damping: 7 }] },
  share: { name: 'share', d: 'M16.6 20.2L20 16.8M17.7 16.6H20.2V19.1', motion: [{ prop: 'x', from: -1.6, stiffness: 240, damping: 10 }, { prop: 'y', from: 1.6, stiffness: 240, damping: 10 }] },
  dot: { name: 'dot', f: 'M17 18.4A1.4 1.4 0 1 0 19.8 18.4A1.4 1.4 0 1 0 17 18.4Z', motion: [{ prop: 'scale', from: -1, stiffness: 260, damping: 8 }] },
  flag: {
    name: 'flag',
    d: 'M17 21V16.2',
    f: 'M17 16H20.4L19.6 17.3L20.4 18.6H17Z',
    motion: [{ prop: 'rotate', kick: 16, stiffness: 220, damping: 6 }],
  },
}

const DISC = circle(CX, CY, R)
const symbol = (b, w, color = 'currentColor') =>
  (b.d ? `<path d="${b.d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>` : '') +
  (b.f ? `<path d="${b.f}" fill="${color}"/>` : '')

/** The ring cut out of the base, and the symbol cut out of filled badges. */
const masks = (b) =>
  `<mask id="{uid}-bcut" maskUnits="userSpaceOnUse" x="-6" y="-6" width="36" height="36">` +
  `<rect x="-6" y="-6" width="36" height="36" fill="#fff"/><path d="${circle(CX, CY, CUT)}" fill="#000"/></mask>` +
  `<mask id="{uid}-bsym" maskUnits="userSpaceOnUse" x="10" y="10" width="16" height="16">` +
  `<rect x="10" y="10" width="16" height="16" fill="#fff"/>${symbol(b, 1.6, '#000')}</mask>`

const badgeArt = {
  solid: (b) => `<path d="${DISC}" mask="url(#{uid}-bsym)"/>`,
  outline: (b) => `<path d="${circle(CX, CY, R - 0.6)}" fill="none" stroke="currentColor" stroke-width="1.5"/>${symbol(b, 1.5)}`,
  duotone: (b) => `<path d="${DISC}" ${DUO}/>${symbol(b, 1.6)}`,
  // a small glossy ink badge: the glass style's one touch of black
  glass: (b) => `<g mask="url(#{uid}-bsym)">${ink(DISC)}</g>`,
  pillow: (b) => `<g mask="url(#{uid}-bsym)">${pillow(DISC)}</g>`,
}

const cap = (s) => s[0].toUpperCase() + s.slice(1)

/**
 * A new icon: `base` with the badge `key` (one of BADGES). Its SVG for a style is drawn the first
 * time that style is read, so making thousands of badged icons costs almost nothing up front.
 */
/*#__NO_SIDE_EFFECTS__*/
export function withBadge(base, key) {
  const b = BADGES[key]
  const svg = {}
  for (const variant of Object.keys(base.svg)) {
    let cached
    Object.defineProperty(svg, variant, {
      enumerable: true,
      get: () =>
        (cached ??=
          `<defs>${masks(b)}</defs>` +
          `<g mask="url(#{uid}-bcut)">${base.svg[variant]}</g>` +
          `<g data-part="badge">${badgeArt[variant](b)}</g>`),
    })
  }
  return {
    id: base.id + cap(key),
    name: `${base.name} ${b.name}`,
    category: base.category,
    tags: [...(base.tags ?? []), key, base.id],
    badgeOf: { base: base.id, badge: key },
    svg,
    parts: { ...base.parts, badge: { pivot: [CX, CY] } },
    motion: [
      ...base.motion,
      { part: 'badge', prop: 'scale', from: -0.7, stiffness: 300, damping: 11, delay: 0.12, hit: { at: 'start', gain: 0.5, pitch: 1.5 } },
      ...b.motion.map((m) => ({ part: 'badge', delay: 0.12, ...m })),
    ],
    sound: base.sound,
  }
}
