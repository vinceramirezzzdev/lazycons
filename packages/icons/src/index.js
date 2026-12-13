/*
 * @lazycons/icons. Import only what you use: `import { bell } from '@lazycons/icons'` pulls in the bell
 * and the shared kit, nothing else (every icon is a pure value, the package has no side effects).
 * `all`, `bases` and `badged` are the whole catalogue: handy for galleries, heavy for apps.
 */
import { bell } from './bell.js'
import { camera } from './camera.js'
import { checkbox } from './checkbox.js'
import { chat } from './chat.js'
import { heart } from './heart.js'
import { star } from './star.js'
import { trash } from './trash.js'
import { lock } from './lock.js'
import { send } from './send.js'
import { download } from './download.js'
import { search } from './search.js'
import { settings } from './settings.js'
import { setA } from './set-a.js'
import { setB } from './set-b.js'
import { setC } from './set-c.js'
import { setD } from './set-d.js'
import { setE } from './set-e.js'
import { setF } from './set-f.js'
import { setG } from './set-g.js'
import { setH } from './set-h.js'
import { setI } from './set-i.js'
import { setJ } from './set-j.js'
import { setK } from './set-k.js'
import { setL } from './set-l.js'
import { withBadge, BADGES } from './_badge.js'

export { VARIANTS } from './_kit.js'
export { bell, camera, checkbox, chat, heart, star, trash, lock, send, download, search, settings }
export * from './set-a.js'
export * from './set-b.js'
export * from './set-c.js'
export * from './set-d.js'
export * from './set-e.js'
export * from './set-f.js'
export * from './set-g.js'
export * from './set-h.js'
export * from './set-i.js'
export * from './set-j.js'
export * from './set-k.js'
export * from './set-l.js'
export { withBadge, BADGES }

/** The hand-built originals first, then the factory-built sets. */
export const originals = [bell, chat, heart, star, camera, send, download, search, checkbox, lock, trash, settings]
/** Every base design (no badge). */
export const bases = [...originals, ...setA, ...setB, ...setC, ...setD, ...setE, ...setF, ...setG, ...setH, ...setI, ...setJ, ...setK, ...setL]

/** Base icons that are symbols themselves don't get badges (a plus with a plus badge says nothing). */
const NO_BADGE = new Set(['plus', 'minus', 'close', 'search']) // search: the badge would hide its handle

/*#__NO_SIDE_EFFECTS__*/
function makeBadged() {
  const keys = Object.keys(BADGES)
  return bases.filter((b) => !NO_BADGE.has(b.id)).flatMap((b) => keys.filter((k) => k !== b.id).map((k) => withBadge(b, k)))
}

/**
 * Every base icon with every badge: folderPlus, bellCheck, mailX, … They are cheap: each one draws
 * its SVG only the first time a style of it is shown. Reach them through `all`, or make one with
 * `withBadge(folder, 'plus')`.
 */
export const badged = /*#__PURE__*/ makeBadged()
export const all = /*#__PURE__*/ [...bases, ...badged]
