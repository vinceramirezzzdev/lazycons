/*
 * The "lazy" personality, shared by every icon on the page:
 *  - laziness (0 = snappy, 1 = sleepy) reshapes every spring, delay and pitch;
 *  - after a quiet spell the icons nap, and the next bit of activity wakes them.
 */
import { playYawn } from './sound.js'

const ACTIVITY_EVENTS = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart']
const NAP_GRACE_MS = 1200
const WAKE_SPREAD_MS = 700

const controllers = new Set()
const subscribers = new Set()
let laziness = 0.5
let idle = { enabled: true, after: 15000 }
let dozing = false
let lastActivity = Date.now()
let napStartedAt = 0
let watching = false
let snapshot = makeSnapshot()

function makeSnapshot() {
  return { laziness, dozing, idle: { ...idle } }
}
function emit() {
  snapshot = makeSnapshot()
  subscribers.forEach((cb) => cb())
}

/** Stable snapshot, safe for React's useSyncExternalStore. */
export const getState = () => snapshot
export function subscribe(cb) {
  subscribers.add(cb)
  return () => {
    subscribers.delete(cb)
  }
}

export const getLaziness = () => laziness
export function setLaziness(value) {
  laziness = Math.min(1, Math.max(0, Number(value) || 0))
  emit()
}

/** How laziness bends the motion: softer springs, a later reaction, a lower voice. */
export function lazyFactors(L = laziness) {
  const stiffness = Math.exp(Math.log(1.5) + (Math.log(0.4) - Math.log(1.5)) * L)
  return {
    stiffness,
    damping: Math.sqrt(stiffness), // keeps the bounce character while slowing it down
    time: 1 / Math.sqrt(stiffness),
    reaction: L * 0.08,
    pitch: 1.06 - 0.16 * L,
  }
}

export function setIdle(opts = {}) {
  idle = { ...idle, ...opts }
  lastActivity = Date.now()
  emit()
}

function watch() {
  if (watching || typeof window === 'undefined') return
  watching = true
  const onActivity = () => {
    lastActivity = Date.now()
    if (dozing && Date.now() - napStartedAt > NAP_GRACE_MS) wake()
  }
  for (const ev of ACTIVITY_EVENTS) window.addEventListener(ev, onActivity, { capture: true, passive: true })
  setInterval(() => {
    if (idle.enabled && !dozing && controllers.size && Date.now() - lastActivity > idle.after) nap()
  }, 500)
}

export function register(ctl) {
  controllers.add(ctl)
  watch()
  if (dozing) ctl.doze()
  return () => {
    controllers.delete(ctl)
  }
}

export function nap() {
  if (dozing) return
  dozing = true
  napStartedAt = Date.now()
  controllers.forEach((c) => c.doze())
  emit()
}

export function wake() {
  if (!dozing) return
  dozing = false
  lastActivity = Date.now()
  // A ripple of wake-ups: 70 ms apart, but the whole page is awake within 0.7 s however many icons there are.
  const step = Math.min(70, WAKE_SPREAD_MS / Math.max(1, controllers.size))
  let i = 0
  controllers.forEach((c) => c.wake(i++ * step))
  playYawn()
  emit()
}

/**
 * Play the icons inside `root` one after another (silently unless asked), e.g. a section that
 * "wakes up" as it scrolls into view. Asleep icons stay asleep.
 */
export function playWithin(root, { sound = false, stagger = 45, max = 16 } = {}) {
  if (dozing || !root) return
  let i = 0
  for (const c of controllers) {
    if (i >= max) break
    if (!root.contains(c.host)) continue
    const at = i++ * stagger
    setTimeout(() => c.play({ sound }), at)
  }
}
