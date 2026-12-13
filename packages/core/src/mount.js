import { toSvg } from './render.js'
import { compile } from './spring.js'
import { playHits } from './sound.js'
import { register, getLaziness } from './lazy.js'
import { injectStyles } from './styles.js'

/** An icon plays when the nearest one of these around it is hovered, focused or clicked. */
const TRIGGER_SELECTOR = 'button, a[href], label, summary, [role="button"], [data-lazycon-trigger]'
const RETRIGGER_MS = 220
const reducedMotion = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null

/** The stretch every icon does when it wakes from a nap. */
const WAKE = {
  id: '__wake',
  parts: { root: { pivot: [12, 21] } },
  motion: [
    { part: 'root', prop: 'scaleY', from: -0.14, stiffness: 240, damping: 10 },
    { part: 'root', prop: 'scaleX', from: 0.07, stiffness: 240, damping: 10 },
    { part: 'root', prop: 'rotate', from: -5, stiffness: 160, damping: 12 },
  ],
}

/**
 * Renders `icon` into `host` and wires its trigger.
 * options: size, animate ('hover' | 'click' | 'mount' | 'none'), sound, volume, label, tune, variant
 * Returns a controller: { play, stop, setTune, destroy }.
 */
export function mount(host, icon, options = {}) {
  if (!host || !icon) throw new Error('lazycons: mount(host, icon) needs a host element and an icon')
  injectStyles()

  const o = { size: 24, animate: 'hover', sound: true, volume: 1, label: null, tune: null, variant: 'solid', ...options }
  host.classList.add('lazycon')
  host.innerHTML = toSvg(icon, { size: o.size, label: o.label, variant: o.variant })
  const svg = host.firstElementChild
  const root = svg.querySelector('.lz-root')
  root.style.transformOrigin = '12px 21px'
  const parts = { root }
  svg.querySelectorAll('[data-part]').forEach((el) => {
    const name = el.getAttribute('data-part')
    const [x, y] = icon.parts?.[name]?.pivot ?? [12, 12]
    el.style.transformOrigin = `${x}px ${y}px`
    parts[name] = el
  })

  let running = []
  let lastTrigger = 0
  const cleanups = []

  const stop = () => {
    running.forEach((a) => a.cancel())
    running = []
  }
  const animateParts = (compiled) => {
    for (const [name, a] of Object.entries(compiled.parts)) {
      const el = parts[name]
      if (!el || a.duration <= 0) continue
      running.push(el.animate(a.keyframes, { duration: a.duration, easing: 'linear' }))
    }
  }

  const ctl = {
    icon,
    host,
    svg,
    /** play({ sound: false }) moves without a sound, e.g. for a demo that runs by itself. */
    play(opts = {}) {
      const c = compile(icon, o.tune, getLaziness())
      stop()
      if (!reducedMotion?.matches) animateParts(c)
      if (o.sound && opts.sound !== false && icon.sound) {
        playHits(icon.id, icon.sound.material, c.hits, {
          pitch: icon.sound.pitch * c.pitch,
          gain: icon.sound.gain ?? 1,
          volume: o.volume * (o.tune?.volume ?? 1),
        })
      }
    },
    stop,
    setTune(tune) {
      o.tune = tune || null
    },
    doze() {
      root.style.animationDelay = `${(-Math.random() * 3.8).toFixed(2)}s`
      svg.classList.add('lz-dozing')
    },
    wake(delayMs = 0) {
      const timer = setTimeout(() => {
        if (!svg.classList.contains('lz-dozing')) return
        svg.classList.remove('lz-dozing')
        if (reducedMotion?.matches) return
        stop()
        animateParts(compile(WAKE, null, getLaziness()))
      }, delayMs)
      cleanups.push(() => clearTimeout(timer))
    },
    destroy() {
      stop()
      cleanups.splice(0).forEach((fn) => fn())
      unregister()
      host.innerHTML = ''
      host.classList.remove('lazycon')
    },
  }

  const on = (el, ev, fn) => {
    el.addEventListener(ev, fn)
    cleanups.push(() => el.removeEventListener(ev, fn))
  }
  const trigger = () => {
    const now = performance.now()
    if (now - lastTrigger < RETRIGGER_MS) return
    lastTrigger = now
    ctl.play()
  }
  const target = host.closest(TRIGGER_SELECTOR) || host

  if (o.animate === 'hover') {
    // A finger has no hover: on touch the icon plays on the tap itself, which is also the gesture
    // that lets the browser start its sound. (pointerenter would fire on touch-down, before that.)
    let tapped = false
    on(target, 'pointerenter', (e) => e.pointerType !== 'touch' && trigger())
    on(target, 'pointerdown', (e) => (tapped = e.pointerType === 'touch'))
    on(target, 'click', () => {
      if (!tapped) return
      tapped = false
      trigger()
    })
    on(target, 'focusin', (e) => {
      if (e.target.matches?.(':focus-visible')) trigger()
    })
  } else if (o.animate === 'click') {
    on(target, 'click', trigger)
  } else if (o.animate === 'mount') {
    if (typeof IntersectionObserver === 'function') {
      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((en) => en.isIntersecting)) {
            io.disconnect()
            ctl.play()
          }
        },
        { threshold: 0.5 },
      )
      io.observe(host)
      cleanups.push(() => io.disconnect())
    } else {
      requestAnimationFrame(() => ctl.play())
    }
  }

  const unregister = register(ctl)
  return ctl
}
