/*
 * Every sound is synthesized with the Web Audio API: no files are downloaded.
 * Browsers keep audio locked until the first click, tap or key press; until then sounds are
 * skipped, never queued (only the sound of the tap that unlocks it waits the moment it takes).
 */

let ctx = null
let master = null
let noiseBuffer = null
let enabled = true
// quiet by default (about -6 dB below the old 0.8): icons should whisper, not shout. setVolume(0..1) to change it.
let volume = 0.4
let voices = 0
const lastPlayed = new Map()
const listeners = new Set()

const notify = () => listeners.forEach((cb) => cb())

function init() {
  if (ctx) return ctx
  const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)
  if (!AC) return null
  ctx = new AC()
  master = ctx.createGain()
  master.gain.value = volume
  master.connect(createBus(ctx, ctx.destination))

  // Seeded, so the same recipe sounds the same on every page load.
  noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const data = noiseBuffer.getChannelData(0)
  const rand = seededRandom(0x1a2c)
  for (let i = 0; i < data.length; i++) data[i] = rand() * 2 - 1

  ctx.onstatechange = notify
  return ctx
}

// Set for a moment while a resume asked for by a real gesture is in flight: sounds started by that same
// tap are scheduled on the still-suspended context and play the instant it runs, instead of being lost.
let resumingUntil = 0

function unlock(e) {
  // Only these count as a user gesture: a mouse press, a finger or pen lifting, a click, a key.
  // A finger touching down does not, on phones the resume would just be refused.
  if (e.type === 'pointerdown' && e.pointerType !== 'mouse') return
  const c = init()
  if (!c || c.state === 'running' || c.state === 'closed') return
  resumingUntil = performance.now() + 300
  c.resume().then(notify, () => {})
}

if (typeof window !== 'undefined') {
  for (const ev of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) {
    window.addEventListener(ev, unlock, { capture: true, passive: true })
  }
}

export const isUnlocked = () => !!ctx && ctx.state === 'running'
const canPlay = () => isUnlocked() || (!!ctx && performance.now() < resumingUntil)
export const isSoundEnabled = () => enabled
export const getVolume = () => volume
export function setSoundEnabled(on) {
  enabled = !!on
  notify()
}
export function setVolume(v) {
  volume = Math.max(0, Math.min(1, +v || 0))
  if (master) master.gain.setTargetAtTime(volume, ctx.currentTime, 0.02)
  notify()
}
export function onAudioState(cb) {
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}

/* ---------- building blocks ---------- */

/** Small deterministic PRNG (mulberry32) returning numbers in [0, 1). */
function seededRandom(seed) {
  let s = seed | 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function envelope(c, t, peak, attack, decay) {
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay)
  return g
}

function tone(c, out, t, { freq, type = 'sine', peak, attack = 0.002, decay, glideTo, glideTime = 0.05 }) {
  const o = c.createOscillator()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + glideTime)
  const g = envelope(c, t, peak, attack, decay)
  o.connect(g).connect(out)
  o.start(t)
  o.stop(t + attack + decay + 0.03)
}

/** Filtered noise burst. `offset` picks a fixed slice of the noise (seconds) for a repeatable sound. */
function noise(c, out, t, { type = 'bandpass', freq, q = 1, peak, attack = 0.001, decay, offset }) {
  const src = c.createBufferSource()
  src.buffer = noiseBuffer
  const f = c.createBiquadFilter()
  f.type = type
  f.frequency.value = freq
  f.Q.value = q
  const g = envelope(c, t, peak, attack, decay)
  src.connect(f).connect(g).connect(out)
  src.start(t, offset ?? Math.random() * 0.5)
  src.stop(t + attack + decay + 0.03)
}

/* ---------- the room: a roomy tiled bathroom ---------- */

/** How loud the bathroom is next to the dry sound. */
const ROOM_WET = 1.15
/** How big the bathroom is: 1 = a small CR (~1 s tail); larger stretches the walls apart and the tail. */
const ROOM_SIZE = 1.6

/**
 * Impulse response of a tiled bathroom, made once per audio context (seeded, so it is
 * the same on every load). Hard tiles give strong reflections within the first milliseconds,
 * a quick "flutter" bouncing between two parallel walls (the boxy ring of a bathroom), and a
 * tail (about 1.6 s at ROOM_SIZE 1.6) that gets darker as it dies. Each ear gets slightly different walls.
 */
const tileImpulses = new WeakMap()
function tileRoomImpulse(c) {
  let ir = tileImpulses.get(c)
  if (ir) return ir
  const sr = c.sampleRate
  const S = ROOM_SIZE
  const len = Math.floor(sr * 1.25 * S)
  ir = c.createBuffer(2, len, sr)
  // a reflection is a short soft bump, not a one-sample click, so the tiles never sound sharp
  const bump = (d, at, amp) => {
    const w = Math.max(4, Math.round(sr * 0.0005))
    const i0 = Math.round(at * sr)
    for (let k = 0; k < w; k++) {
      const i = i0 + k
      if (i < len) d[i] += amp * Math.sin((Math.PI * k) / w) ** 2
    }
  }
  const EARLY = [
    [[0.0019, 0.62], [0.0036, 0.48], [0.0058, 0.4], [0.0087, 0.32], [0.0117, 0.26], [0.0157, 0.2], [0.021, 0.14]],
    [[0.0024, 0.58], [0.0042, 0.45], [0.0067, 0.38], [0.0096, 0.3], [0.0129, 0.24], [0.0171, 0.18], [0.0226, 0.13]],
  ]
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch)
    const rand = seededRandom(0x7e11e + ch * 31)
    // diffuse tail: noise through a one-pole low-pass that closes over time (highs die first)
    let lp = 0
    for (let i = 0; i < len; i++) {
      const t = i / sr
      const a = 0.7 - 0.55 * Math.min(1, t / (0.5 * S))
      lp += (rand() * 2 - 1 - lp) * a
      const build = Math.min(1, t / (0.008 * S))
      d[i] = lp * build * Math.exp(-t / (0.15 * S)) * 0.45 // RT60 ≈ 1 s × S
    }
    // early reflections off the nearby walls, floor and ceiling
    for (const [at, amp] of EARLY[ch]) bump(d, at * S, amp)
    // flutter echo between two parallel tiled walls (~7 ms × S apart)
    const period = (ch ? 0.0073 : 0.0068) * S
    for (let n = 1; n * period < 0.25 * S; n++) bump(d, n * period + 0.001, 0.18 * 0.84 ** n)
  }
  // unit energy: the room returns as much energy as it is fed, and ROOM_WET sets the mix
  let energy = 0
  for (let ch = 0; ch < 2; ch++) for (const v of ir.getChannelData(ch)) energy += v * v
  const scale = 1 / Math.sqrt(energy / 2)
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch)
    for (let i = 0; i < len; i++) d[i] *= scale
  }
  tileImpulses.set(c, ir)
  return ir
}

/**
 * The bathroom every sound plays in. Returns the input node: whatever is connected to it is
 * heard dry plus the room. The room is fed in mono, so a sound panned to one side still fills
 * the whole room (as a real one does), while the dry sound keeps its position. The tail is
 * kept light around 250 Hz and its top end is shelved down so the tiles never get piercing.
 * A short pre-delay keeps the hit itself clear before the room answers: airy, not muddy.
 */
export function createRoom(c, out) {
  const input = c.createGain()
  input.connect(out) // dry

  const send = c.createGain()
  send.channelCount = 1
  send.channelCountMode = 'explicit'
  send.channelInterpretation = 'speakers'
  const conv = c.createConvolver()
  conv.normalize = false // the impulse is already scaled to unit energy
  conv.buffer = tileRoomImpulse(c)
  const hp = c.createBiquadFilter()
  hp.type = 'highpass'
  hp.frequency.value = 140
  const box = c.createBiquadFilter()
  box.type = 'peaking'
  box.frequency.value = 250
  box.Q.value = 1.2
  box.gain.value = -2 // keep the tail light: a boomy room makes everything feel heavy
  const shelf = c.createBiquadFilter()
  shelf.type = 'highshelf'
  shelf.frequency.value = 3200
  shelf.gain.value = -9
  const wet = c.createGain()
  wet.gain.value = ROOM_WET
  const pre = c.createDelay(0.1)
  pre.delayTime.value = 0.018
  input.connect(send).connect(pre).connect(conv).connect(hp).connect(box).connect(shelf).connect(wet).connect(out)
  return input
}

/**
 * The whole output: the room, then a safety that leaves normal levels alone. A compressor is
 * not used on purpose: its automatic make-up gain pushes the echo up and squeezes the hits,
 * which made everything sound pressed. The soft clip is linear below 0.6 and only rounds off
 * peaks above that, so the sounds keep their natural, light dynamics.
 */
export function createBus(c, out, { limit = true } = {}) {
  if (!limit) return createRoom(c, out)
  const clip = c.createWaveShaper()
  clip.curve = softClipCurve()
  clip.oversample = '2x'
  clip.connect(out)
  return createRoom(c, clip)
}
let clipCurve = null
function softClipCurve() {
  if (clipCurve) return clipCurve
  const n = 2049
  clipCurve = new Float32Array(n)
  const knee = 0.6
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1
    const a = Math.abs(x)
    clipCurve[i] = a <= knee ? x : Math.sign(x) * (knee + (1 - knee) * Math.tanh((a - knee) / (1 - knee)))
  }
  return clipCurve
}

/**
 * Where a sound sits in space. Each hit is placed in 3D with the browser's HRTF panner
 * (best on headphones): in front of the listener, slightly up, swung left or right by `pan`
 * (-1..1 → up to 60° to either side). Distance never changes the level; SFX_LEVEL sets it.
 */
const SFX_LEVEL = 1.2
export function spatialVoice(c, out, pan = 0) {
  const level = c.createGain()
  level.gain.value = SFX_LEVEL
  const p = c.createPanner()
  p.panningModel = 'HRTF'
  p.distanceModel = 'linear'
  p.rolloffFactor = 0
  const az = Math.max(-1, Math.min(1, pan)) * (Math.PI / 3)
  const r = 1.5
  setPosition(p, Math.sin(az) * r, 0.25, -Math.cos(az) * r)
  // The HRTF panner lifts the lows (~+3 dB) and scoops 1–1.5 kHz (~−5 dB) for a source in front;
  // undo that so the sound keeps its tone and its "bitaw", and only gains its place in space.
  const low = eq(c, 'lowshelf', 280, -3)
  const mid = eq(c, 'peaking', 1250, 4.5, 0.9)
  const top = eq(c, 'highshelf', 3500, -3)
  level.connect(low).connect(mid).connect(top).connect(p).connect(out)
  return level
}
function eq(c, type, freq, gain, q) {
  const f = c.createBiquadFilter()
  f.type = type
  f.frequency.value = freq
  f.gain.value = gain
  if (q) f.Q.value = q
  return f
}
function setPosition(p, x, y, z) {
  if (p.positionX) {
    p.positionX.value = x
    p.positionY.value = y
    p.positionZ.value = z
  } else p.setPosition(x, y, z)
}

/* ---------- materials: (ctx, out, time, { pitch, gain }) => seconds of tail ---------- */

export const MATERIALS = {
  /** Small bell: inharmonic partials with long, staggered decays, plus a bright strike. */
  metal(c, out, t, { pitch, gain }) {
    const partials = [
      [1, 1, 0.9],
      [2.76, 0.3, 0.5],
      [5.4, 0.12, 0.28],
      [8.93, 0.04, 0.15],
    ]
    for (const [ratio, amp, decay] of partials) {
      tone(c, out, t, { freq: pitch * ratio, peak: gain * 0.32 * amp, decay })
    }
    noise(c, out, t, { freq: 2600, q: 0.7, peak: gain * 0.07, decay: 0.02 }) // soft strike
    return 0.95
  },

  /**
   * Mechanical camera shutter: two curtains (open left, close right), each a body punch + a
   * mid-range snap + a short blade ring. A high-shelf cut keeps the top end from piercing;
   * the space comes from the shared bathroom room.
   */
  shutter(c, out, t, { pitch, gain }) {
    const shelf = c.createBiquadFilter()
    shelf.type = 'highshelf'
    shelf.frequency.value = 3500
    shelf.gain.value = -12
    const top = c.createBiquadFilter()
    top.type = 'lowpass'
    top.frequency.value = 7500
    top.Q.value = 0.5
    shelf.connect(top).connect(out)
    const dry = c.createGain()
    dry.connect(shelf)

    // Fixed noise slices: a real shutter sounds the same every time, and no random spike sneaks in.
    const curtain = (at, level, pan, p, [knock, snap, ring]) => {
      const pn = c.createStereoPanner()
      pn.pan.value = pan
      pn.connect(dry)
      tone(c, pn, at, { freq: p * 0.17, glideTo: p * 0.065, glideTime: 0.05, peak: gain * 0.2 * level, attack: 0.002, decay: 0.06 }) // punch
      noise(c, pn, at, { freq: p * 0.55, q: 1, peak: gain * 1.4 * level, attack: 0.003, decay: 0.025, offset: knock }) // mechanical knock
      noise(c, pn, at, { freq: p * 1.4, q: 0.8, peak: gain * 2.4 * level, attack: 0.003, decay: 0.03, offset: snap }) // snap
      noise(c, pn, at, { freq: p * 2.2, q: 5, peak: gain * 1.2 * level, attack: 0.003, decay: 0.045, offset: ring }) // blade ring
    }
    curtain(t, 1, -0.35, pitch, [0.11, 0.23, 0.37])
    curtain(t + 0.065, 0.8, 0.35, pitch * 0.85, [0.52, 0.64, 0.78])
    return 0.45
  },

  /** Hollow wooden "tok": a falling sine knock plus a short resonant tap. */
  wood(c, out, t, { pitch, gain }) {
    tone(c, out, t, { freq: pitch * 1.8, glideTo: pitch, glideTime: 0.03, peak: gain * 0.5, decay: 0.09 })
    tone(c, out, t, { type: 'triangle', freq: pitch * 2.9, peak: gain * 0.1, decay: 0.04 })
    noise(c, out, t, { freq: pitch * 4, q: 4, peak: gain * 0.25, decay: 0.03 })
    return 0.15
  },

  /** Soft "bloop": a quick upward glide, like a bubble popping. */
  bubble(c, out, t, { pitch, gain }) {
    tone(c, out, t, { freq: pitch * 0.6, glideTo: pitch * 1.4, glideTime: 0.07, attack: 0.004, peak: gain * 0.45, decay: 0.12 })
    tone(c, out, t, { freq: pitch * 1.2, glideTo: pitch * 2.8, glideTime: 0.06, attack: 0.004, peak: gain * 0.06, decay: 0.06 })
    return 0.15
  },

  /** A round, soft "pum": a falling body note, a small pop on top and a puff of air. */
  pop(c, out, t, { pitch, gain }) {
    tone(c, out, t, { freq: pitch, glideTo: pitch * 0.62, glideTime: 0.06, attack: 0.003, peak: gain * 0.32, decay: 0.12 })
    tone(c, out, t, { freq: pitch * 2.4, glideTo: pitch * 1.6, glideTime: 0.03, attack: 0.002, peak: gain * 0.22, decay: 0.06 })
    noise(c, out, t, { freq: pitch * 3, q: 1.2, peak: gain * 0.4, attack: 0.002, decay: 0.022, offset: 0.3 })
    return 0.2
  },

  /** A whoosh that travels from left to right: band-passed air whose band rises, then settles. */
  air(c, out, t, { pitch, gain }) {
    const src = c.createBufferSource()
    src.buffer = noiseBuffer
    const f = c.createBiquadFilter()
    f.type = 'bandpass'
    f.Q.value = 1.2
    f.frequency.setValueAtTime(pitch * 0.6, t)
    f.frequency.exponentialRampToValueAtTime(pitch * 1.8, t + 0.16)
    f.frequency.exponentialRampToValueAtTime(pitch * 1.1, t + 0.3)
    const g = c.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(gain * 2.4, t + 0.07)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32)
    const pan = c.createStereoPanner()
    pan.pan.setValueAtTime(-0.6, t)
    pan.pan.linearRampToValueAtTime(0.6, t + 0.3)
    src.connect(f).connect(g).connect(pan).connect(out)
    src.start(t, 0.6)
    src.stop(t + 0.36)
    noise(c, out, t, { type: 'lowpass', freq: pitch * 0.35, peak: gain * 0.35, attack: 0.02, decay: 0.08, offset: 0.1 })
    return 0.4
  },

  /** A light tin lid: a few inharmonic partials that die fast, a knock and a dull clank. */
  tin(c, out, t, { pitch, gain }) {
    for (const [ratio, amp, decay] of [
      [1, 0.6, 0.18],
      [1.58, 0.4, 0.12],
      [2.31, 0.25, 0.08],
      [3.07, 0.12, 0.05],
    ]) {
      tone(c, out, t, { freq: pitch * ratio, peak: gain * 0.3 * amp, decay })
    }
    noise(c, out, t, { freq: pitch * 1.2, q: 1.5, peak: gain * 0.5, attack: 0.002, decay: 0.03, offset: 0.42 })
    tone(c, out, t, { freq: pitch * 0.4, glideTo: pitch * 0.3, glideTime: 0.04, peak: gain * 0.1, decay: 0.04 })
    return 0.25
  },

  /** A lock: a light "tk" as the shackle drops, then the heavier "chk" of it catching. */
  latch(c, out, t, { pitch, gain }) {
    const left = c.createStereoPanner()
    left.pan.value = -0.2
    left.connect(out)
    const right = c.createStereoPanner()
    right.pan.value = 0.2
    right.connect(out)
    noise(c, left, t, { freq: pitch * 1.6, q: 2, peak: gain * 1.5, attack: 0.002, decay: 0.015, offset: 0.05 })
    const t2 = t + 0.045
    noise(c, right, t2, { freq: pitch * 0.9, q: 1.2, peak: gain * 2.2, attack: 0.002, decay: 0.03, offset: 0.19 })
    tone(c, right, t2, { freq: pitch * 0.32, glideTo: pitch * 0.24, glideTime: 0.04, peak: gain * 0.12, decay: 0.04 })
    noise(c, right, t2, { freq: pitch * 2.4, q: 6, peak: gain * 0.6, attack: 0.002, decay: 0.04, offset: 0.33 })
    return 0.15
  },

  /** Something small dropping in: a falling blip, then a soft "tok" as it lands. */
  drop(c, out, t, { pitch, gain }) {
    tone(c, out, t, { freq: pitch * 1.6, glideTo: pitch * 0.7, glideTime: 0.09, attack: 0.004, peak: gain * 0.35, decay: 0.1 })
    const t2 = t + 0.1
    tone(c, out, t2, { freq: pitch * 0.9, glideTo: pitch * 0.6, glideTime: 0.02, peak: gain * 0.45, decay: 0.07 })
    noise(c, out, t2, { freq: pitch * 2.2, q: 3, peak: gain * 0.3, attack: 0.002, decay: 0.02, offset: 0.27 })
    return 0.25
  },

  /** A gear ratchet: soft ticks that slow down as the gear settles, alternating left and right. */
  ratchet(c, out, t, { pitch, gain }) {
    let at = t
    for (let i = 0; i < 6; i++) {
      const lvl = 1 - i * 0.1
      const p = c.createStereoPanner()
      p.pan.value = i % 2 ? 0.18 : -0.18
      p.connect(out)
      noise(c, p, at, { freq: pitch * 1.5, q: 3.5, peak: gain * 2.4 * lvl, attack: 0.002, decay: 0.014, offset: 0.05 + i * 0.07 })
      tone(c, p, at, { freq: pitch * 0.6, peak: gain * 0.3 * lvl, decay: 0.025 })
      at += 0.028 * 1.25 ** i
    }
    return 0.5
  },

  /** A soft glass chime: a pure note with a slow shimmer (two tones a hair apart) and a quiet octave. */
  chime(c, out, t, { pitch, gain }) {
    tone(c, out, t, { freq: pitch, attack: 0.004, peak: gain * 0.3, decay: 0.6 })
    tone(c, out, t, { freq: pitch * 1.003, attack: 0.004, peak: gain * 0.18, decay: 0.6 })
    tone(c, out, t, { freq: pitch * 2, attack: 0.004, peak: gain * 0.07, decay: 0.35 })
    tone(c, out, t, { freq: pitch * 3, attack: 0.004, peak: gain * 0.02, decay: 0.2 })
    return 0.7
  },

  /** Lift-off: a low rumble under a band of air that climbs and drifts from left to right. */
  rocket(c, out, t, { pitch, gain }) {
    const src = c.createBufferSource()
    src.buffer = noiseBuffer
    const f = c.createBiquadFilter()
    f.type = 'bandpass'
    f.Q.value = 0.9
    f.frequency.setValueAtTime(pitch * 0.4, t)
    f.frequency.exponentialRampToValueAtTime(pitch * 2.2, t + 0.45)
    const g = c.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(gain * 2, t + 0.1)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55)
    const pan = c.createStereoPanner()
    pan.pan.setValueAtTime(-0.4, t)
    pan.pan.linearRampToValueAtTime(0.5, t + 0.5)
    src.connect(f).connect(g).connect(pan).connect(out)
    src.start(t, 0.3)
    src.stop(t + 0.6)
    noise(c, out, t, { type: 'lowpass', freq: pitch * 0.25, peak: gain * 0.9, attack: 0.03, decay: 0.22, offset: 0.55 }) // rumble
    tone(c, out, t, { freq: pitch * 0.18, glideTo: pitch * 0.3, glideTime: 0.3, attack: 0.02, peak: gain * 0.12, decay: 0.25 })
    return 0.65
  },

  /** A soft interface click: a short knock with a little body. */
  click(c, out, t, { pitch, gain }) {
    noise(c, out, t, { freq: pitch * 2, q: 2.5, peak: gain * 2.3, attack: 0.002, decay: 0.012, offset: 0.15 })
    tone(c, out, t, { freq: pitch, glideTo: pitch * 0.7, glideTime: 0.02, attack: 0.002, peak: gain * 0.25, decay: 0.035 })
    return 0.1
  },

  /** A friendly electronic "bi-dip": two short sine notes a fourth apart. */
  blip(c, out, t, { pitch, gain }) {
    tone(c, out, t, { freq: pitch, attack: 0.004, peak: gain * 0.34, decay: 0.06 })
    tone(c, out, t + 0.07, { freq: pitch * 1.335, attack: 0.004, peak: gain * 0.34, decay: 0.1 })
    tone(c, out, t + 0.07, { type: 'triangle', freq: pitch * 2.67, attack: 0.004, peak: gain * 0.03, decay: 0.06 })
    return 0.25
  },

  /** A plucked string: a bright attack that mellows, with a soft second harmonic. */
  pluck(c, out, t, { pitch, gain }) {
    tone(c, out, t, { type: 'triangle', freq: pitch, attack: 0.002, peak: gain * 0.35, decay: 0.4 })
    tone(c, out, t, { freq: pitch * 2, attack: 0.002, peak: gain * 0.1, decay: 0.15 })
    tone(c, out, t, { freq: pitch * 3.01, attack: 0.002, peak: gain * 0.04, decay: 0.07 })
    noise(c, out, t, { freq: pitch * 4, q: 2, peak: gain * 0.2, attack: 0.001, decay: 0.008, offset: 0.61 })
    return 0.5
  },

  /** A water drop: a quick rising "plip", then a smaller echoing one. */
  drip(c, out, t, { pitch, gain }) {
    tone(c, out, t, { freq: pitch * 0.8, glideTo: pitch * 2, glideTime: 0.035, attack: 0.002, peak: gain * 0.4, decay: 0.06 })
    tone(c, out, t + 0.11, { freq: pitch * 1.1, glideTo: pitch * 2.4, glideTime: 0.03, attack: 0.002, peak: gain * 0.14, decay: 0.05 })
    return 0.3
  },

  /** A small spark: a soft crackle with a falling buzz under it. */
  zap(c, out, t, { pitch, gain }) {
    for (let i = 0; i < 3; i++) {
      noise(c, out, t + i * 0.022, { freq: pitch * (2.4 - i * 0.4), q: 1.5, peak: gain * (2 - i * 0.5), attack: 0.001, decay: 0.012, offset: 0.7 + i * 0.05 })
    }
    tone(c, out, t, { type: 'triangle', freq: pitch, glideTo: pitch * 0.35, glideTime: 0.12, attack: 0.003, peak: gain * 0.12, decay: 0.12 })
    return 0.25
  },

  /** Paper: a short brushed rustle, like a page or a card turning over. */
  paper(c, out, t, { pitch, gain }) {
    noise(c, out, t, { freq: pitch * 1.5, q: 0.7, peak: gain * 2, attack: 0.012, decay: 0.05, offset: 0.81 })
    noise(c, out, t + 0.05, { freq: pitch * 1.1, q: 0.8, peak: gain * 1.4, attack: 0.01, decay: 0.05, offset: 0.9 })
    tone(c, out, t, { freq: pitch * 0.5, glideTo: pitch * 0.4, glideTime: 0.04, peak: gain * 0.06, decay: 0.04 })
    return 0.2
  },

  /** A soft thud: something padded landing on a table. */
  thud(c, out, t, { pitch, gain }) {
    tone(c, out, t, { freq: pitch * 1.3, glideTo: pitch * 0.8, glideTime: 0.05, attack: 0.003, peak: gain * 0.28, decay: 0.08 })
    noise(c, out, t, { freq: pitch * 2.6, q: 1.5, peak: gain * 0.9, attack: 0.002, decay: 0.025, offset: 0.62 })
    noise(c, out, t, { type: 'lowpass', freq: pitch * 3, peak: gain * 0.6, attack: 0.002, decay: 0.03, offset: 0.44 })
    return 0.15
  },
}

/**
 * Plays the hits that `compile` derived from an icon's motion.
 * `key` identifies the icon so fast repeats are softened (or skipped) instead of piling up.
 */
export function playHits(key, material, hits, { pitch = 600, gain = 1, volume: vol = 1 } = {}) {
  if (!enabled || !hits.length || !canPlay()) return
  const now = ctx.currentTime
  const since = now - (lastPlayed.get(key) ?? -1)
  if (since < 0.05) return
  lastPlayed.set(key, now)
  const repeatGain = since < 0.3 ? 0.45 : 1
  const synth = MATERIALS[material] ?? MATERIALS.wood

  for (const h of hits) {
    if (voices > 32) break
    const voice = spatialVoice(ctx, master, h.pan)
    const tail = synth(ctx, voice, now + 0.01 + h.t, {
      pitch: pitch * h.pitch,
      gain: gain * vol * repeatGain * h.strength,
    })
    voices++
    setTimeout(() => {
      voices--
      voice.disconnect()
    }, (h.t + tail + 0.15) * 1000)
  }
}

/** The sleepy little sound the icons make when they wake up together. */
export function playYawn() {
  if (!enabled || !isUnlocked()) return
  const t = ctx.currentTime + 0.02
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 1100
  lp.connect(master)
  tone(ctx, lp, t, { freq: 520, glideTo: 230, glideTime: 0.7, attack: 0.12, peak: 0.1, decay: 0.7 })
  tone(ctx, lp, t, { type: 'triangle', freq: 260, glideTo: 115, glideTime: 0.7, attack: 0.12, peak: 0.05, decay: 0.7 })
  setTimeout(() => lp.disconnect(), 1300)
}
