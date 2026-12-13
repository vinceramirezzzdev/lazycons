import { lazyFactors } from './lazy.js'

const FPS = 60
const SUBSTEPS = 4
const MAX_SECONDS = 3

/** Value each property returns to, unless the channel sets `rest`. Transform values are offsets. */
const REST = { rotate: 0, x: 0, y: 0, scale: 0, scaleX: 0, scaleY: 0, opacity: 1, dash: 0 }
const TRANSFORM_PROPS = new Set(['rotate', 'x', 'y', 'scale', 'scaleX', 'scaleY'])

/**
 * Damped spring, x'' = -k·x - c·x'. Starts at `from` (offset from rest) with a velocity
 * of `kick` amplitude units (kick · ω), holds still until `delay`, then runs until it settles.
 * Returns one sample per 60 fps frame and the moments the motion turns around (extremes).
 */
export function simulate({ from = 0, kick = 0, stiffness, damping, delay = 0 }) {
  const k = stiffness
  const c = damping
  const w = Math.sqrt(k)
  const dt = 1 / (FPS * SUBSTEPS)
  const eps = Math.max(Math.abs(from), Math.abs(kick), 1e-3) * 0.004
  let x = from
  let v = kick * w
  let prevV = v
  let t = 0
  const frames = []
  const extremes = []
  const crossings = [] // moments the motion passes back through rest, with its speed

  for (let f = 0; ; f++) {
    const tf = f / FPS
    frames.push(x)
    const settled = tf >= delay && Math.abs(x) < eps && Math.abs(v) < eps * w
    if (settled || tf >= MAX_SECONDS) {
      frames[frames.length - 1] = 0
      break
    }
    for (let s = 0; s < SUBSTEPS; s++) {
      if (t >= delay) {
        const prevX = x
        v += (-k * x - c * v) * dt
        x += v * dt
        if (prevX !== 0 && x !== 0 && Math.sign(x) !== Math.sign(prevX)) crossings.push({ t, v })
        if (prevV !== 0 && Math.sign(v) !== Math.sign(prevV)) extremes.push({ t, x })
        prevV = v
      }
      t += dt
    }
  }
  return { frames, extremes, crossings }
}

const clamp = (v, range) => (range ? Math.min(range[1], Math.max(range[0], v)) : v)
const r3 = (n) => Math.round(n * 1000) / 1000

const cache = new Map()

/**
 * Turns an icon's motion recipe into Web Animations keyframes per part, plus the
 * sound "hits" (time, strength, stereo pan, pitch) derived from that same motion.
 */
export function compile(icon, tune = null, laziness = 0.5) {
  const key = `${icon.id}|${laziness}|${tune ? JSON.stringify(tune) : ''}`
  const hit = cache.get(key)
  if (hit) return hit

  const L = lazyFactors(laziness)
  const kickMul = tune?.kick ?? 1
  const kMul = (tune?.stiffness ?? 1) * L.stiffness
  const cMul = (tune?.damping ?? 1) * L.damping

  const byPart = {}
  const hits = []
  const framesOf = {} // `${part}.${prop}` → frames, for `follow` channels

  for (const ch of icon.motion) {
    // A `follow` channel copies another part's motion, optionally minus a parent's, e.g. a blurred
    // reflection nested inside the bell body that must track the clapper: { of: 'clapper', minus: 'body' }.
    if (ch.follow) {
      const a = framesOf[`${ch.follow.of}.${ch.prop}`] ?? [0]
      const b = ch.follow.minus ? (framesOf[`${ch.follow.minus}.${ch.prop}`] ?? [0]) : [0]
      const n = Math.max(a.length, b.length)
      const values = Array.from({ length: n }, (_, i) => a[Math.min(i, a.length - 1)] - b[Math.min(i, b.length - 1)])
      ;(byPart[ch.part] ??= []).push({ prop: ch.prop, rest: REST[ch.prop], clamp: ch.clamp, values })
      continue
    }
    const isTransform = TRANSFORM_PROPS.has(ch.prop)
    const amp = isTransform && !ch.steady ? kickMul : 1 // `steady` channels ignore the Kick tuner
    const delay = (ch.delay ?? 0) * L.time + L.reaction
    const sim = simulate({
      from: (ch.from ?? 0) * amp,
      kick: (ch.kick ?? 0) * amp,
      stiffness: ch.stiffness * kMul,
      damping: ch.damping * cMul,
      delay,
    })
    ;(byPart[ch.part] ??= []).push({ prop: ch.prop, rest: ch.rest ?? REST[ch.prop], clamp: ch.clamp, values: sim.frames })
    framesOf[`${ch.part}.${ch.prop}`] = sim.frames

    if (ch.hit) {
      const h = typeof ch.hit === 'string' ? { at: ch.hit } : ch.hit
      const pivotX = icon.parts?.[ch.part]?.pivot?.[0] ?? 12
      const basePan = Math.max(-1, Math.min(1, (pivotX - 12) / 8))
      if (h.at === 'start') {
        hits.push({ t: delay, strength: h.gain ?? 1, pan: basePan, pitch: h.pitch ?? 1 })
      } else if (h.at === 'extremes') {
        const max = Math.max(...sim.extremes.map((e) => Math.abs(e.x)), 1e-6)
        for (const e of sim.extremes.slice(0, h.max ?? 6)) {
          // `floor` guarantees every counted extreme rings (at least that loud), however damped.
          const raw = Math.abs(e.x) / max
          if (raw < 0.15 && h.floor == null) continue
          const s = Math.max(raw, h.floor ?? 0)
          // A clockwise rotation about a top pivot swings the bottom to the left.
          const dir = ch.prop === 'rotate' ? -Math.sign(e.x) : Math.sign(e.x)
          hits.push({ t: e.t, strength: s * (h.gain ?? 1), pan: basePan + dir * 0.6 * s, pitch: h.pitch ?? 1 })
        }
      } else if (h.at === 'cross') {
        // Lands: the moments the part comes back through rest, moving back from where it was sent
        // (a lid shutting, a shackle clicking home). Louder the faster it lands.
        const away = Math.sign(ch.from || ch.kick || 1)
        const lands = sim.crossings.filter((e) => Math.sign(e.v) === -away)
        const max = Math.max(...lands.map((e) => Math.abs(e.v)), 1e-6)
        for (const e of lands.slice(0, h.max ?? 3)) {
          const raw = Math.abs(e.v) / max
          if (raw < 0.15 && h.floor == null) continue
          const s = Math.max(raw, h.floor ?? 0)
          hits.push({ t: e.t, strength: s * (h.gain ?? 1), pan: basePan, pitch: h.pitch ?? 1 })
        }
      }
    }
  }

  const parts = {}
  let duration = 0
  for (const [name, chans] of Object.entries(byPart)) {
    const n = Math.max(...chans.map((c) => c.values.length))
    const keyframes = []
    for (let i = 0; i < n; i++) {
      const kf = {}
      let tx = 0, ty = 0, rot = 0, s = 0, sx = 0, sy = 0, hasTransform = false
      for (const c of chans) {
        const v = c.values[Math.min(i, c.values.length - 1)]
        switch (c.prop) {
          case 'rotate': rot += v; hasTransform = true; break
          case 'x': tx += v; hasTransform = true; break
          case 'y': ty += v; hasTransform = true; break
          case 'scale': s += v; hasTransform = true; break
          case 'scaleX': sx += v; hasTransform = true; break
          case 'scaleY': sy += v; hasTransform = true; break
          case 'opacity': kf.opacity = r3(clamp(c.rest + v, c.clamp ?? [0, 1])); break
          case 'dash': kf.strokeDashoffset = r3(clamp(c.rest + v, c.clamp)); break
        }
      }
      if (hasTransform) {
        kf.transform = `translate(${r3(tx)}px, ${r3(ty)}px) rotate(${r3(rot)}deg) scale(${r3(1 + s + sx)}, ${r3(1 + s + sy)})`
      }
      keyframes.push(kf)
    }
    const ms = ((n - 1) / FPS) * 1000
    duration = Math.max(duration, ms)
    parts[name] = { keyframes, duration: ms }
  }

  hits.sort((a, b) => a.t - b.t)
  const result = { parts, hits, duration, pitch: (tune?.pitch ?? 1) * L.pitch }
  if (cache.size > 300) cache.clear()
  cache.set(key, result)
  return result
}
