import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { Lazycon } from '@lazycons/react'
import * as iconModule from '@lazycons/icons'
import { Privacy, Terms } from './Legal.jsx'
import {
  defineElement,
  getState,
  isSoundEnabled,
  isUnlocked,
  nap,
  onAudioState,
  playWithin,
  setIdle,
  setLaziness,
  setSoundEnabled,
  subscribe,
  toSvg,
} from '@lazycons/core'

defineElement(iconModule)
const icons = iconModule.all
const VARIANTS = iconModule.VARIANTS
const byId = Object.fromEntries(icons.map((i) => [i.id, i]))
const { bell, chat, heart, send, paperclip, smile, mic, drop } = iconModule

const SIZES = [24, 32, 40, 48]
const INKS = [
  { name: 'Ink', value: '#1d1d1f' },
  { name: 'Graphite', value: '#6e6e73' },
  { name: 'Silver', value: '#a1a1a6' },
]
const DEFAULT_TUNE = { kick: 1, stiffness: 1, damping: 1, pitch: 1, volume: 1 }
const TUNERS = [
  { key: 'kick', label: 'Kick', min: 0.3, max: 2 },
  { key: 'stiffness', label: 'Stiffness', min: 0.4, max: 2 },
  { key: 'damping', label: 'Damping', min: 0.4, max: 2.5 },
  { key: 'pitch', label: 'Pitch', min: 0.5, max: 2 },
  { key: 'volume', label: 'Volume', min: 0, max: 1.5 },
]
const MATERIAL_LABEL = {
  metal: 'Brass',
  shutter: 'Shutter',
  wood: 'Wood',
  bubble: 'Bubble',
  pop: 'Pop',
  air: 'Air',
  tin: 'Tin',
  latch: 'Latch',
  drop: 'Drop',
  ratchet: 'Ratchet',
  chime: 'Chime',
  rocket: 'Lift-off',
  click: 'Click',
  blip: 'Blip',
  pluck: 'Pluck',
  drip: 'Drip',
  zap: 'Spark',
  paper: 'Paper',
  thud: 'Thud',
}
/** Our mark: a sleepy, leaning squircle with closed eyes, and a "z" drifting off. Icons for the lazy. */
const MARK = (ink, eye) =>
  `<svg viewBox="0 0 30 26" width="100%" height="100%" aria-hidden="true">` +
  `<g class="mark-head"><rect x="2" y="6" width="19" height="18" rx="7" fill="${ink}" transform="rotate(-9 11.5 15)"/>` +
  `<path d="M6.6 15.6q1.9 1.9 3.8 0M13 14.6q1.9 1.9 3.8 0" fill="none" stroke="${eye}" stroke-width="1.7" stroke-linecap="round"/></g>` +
  `<path class="mark-z" d="M22.4 2.6h4.4l-4.4 4.6h4.4" fill="none" stroke="${ink}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`
const MARK_SVG = MARK('#1d1d1f', '#fff')
/** The faces of the set: shown in the hero, the sampler and the wall. */
const FEATURED_IDS = ['rocket', 'bell', 'heart', 'star', 'chat', 'camera', 'send', 'sun', 'moon', 'flame', 'lock', 'settings']
const featured = [...FEATURED_IDS.map((id) => byId[id]).filter(Boolean), ...icons.filter((i) => !FEATURED_IDS.includes(i.id))].slice(0, 12)
/** Pages of the full library: one small page at a time, no endless scroll; glass icons are heavy to draw. */
const PAGE = 24
const COUNT = icons.length.toLocaleString('en-US')
const matches = (icon, q) => !q || [icon.id, icon.name, icon.category, ...(icon.tags ?? [])].some((s) => s?.toLowerCase().includes(q))
const INK = '#1d1d1f'
/** One row of hero tiles per style. */
const HERO_ROWS = ['glass', 'outline', 'solid']

const lazinessWord = (L) => (L < 0.25 ? 'Snappy' : L < 0.6 ? 'Relaxed' : L < 0.85 ? 'Lazy' : 'Sleepy')

/**
 * Sections come in as you scroll: they rise a little and come into focus, cards one after another,
 * and the icons inside wake up and move once (silently). The hero is already on screen, so it is left alone.
 */
const REVEAL = '.sampler, .boxes, .features .feature, .library'
function useScrollReveal() {
  useEffect(() => {
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const els = [...document.querySelectorAll(REVEAL)]
    els.forEach((el) => (el.dataset.reveal = 'out'))
    const timers = []
    const io = new IntersectionObserver(
      (entries) => {
        let n = 0
        for (const e of entries) {
          if (!e.isIntersecting) continue
          const el = e.target
          io.unobserve(el)
          const delay = n++ * 90
          el.style.setProperty('--rv-delay', `${delay}ms`)
          el.dataset.reveal = 'in'
          timers.push(setTimeout(() => playWithin(el), delay + 220))
          // once it has arrived, hand the element back to its own styles
          timers.push(setTimeout(() => {
            delete el.dataset.reveal
            el.style.removeProperty('--rv-delay')
          }, delay + 1000))
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => {
      io.disconnect()
      timers.forEach(clearTimeout)
      els.forEach((el) => delete el.dataset.reveal)
    }
  }, [])
}

function useAudio() {
  const read = () => ({ enabled: isSoundEnabled(), unlocked: isUnlocked() })
  const [state, setState] = useState(read)
  useEffect(() => onAudioState(() => setState(read())), [])
  return state
}

function tuneProp(tune) {
  const changed = Object.entries(tune || {})
    .filter(([k, v]) => Math.abs(v - DEFAULT_TUNE[k]) > 1e-3)
    .map(([k, v]) => `${k}: ${+v.toFixed(2)}`)
  return changed.length ? ` tune={{ ${changed.join(', ')} }}` : ''
}

function snippet(kind, icon, size, trigger, tune, variant) {
  const anim = trigger === 'hover' ? '' : ` animate="${trigger}"`
  const style = variant === 'solid' ? '' : ` variant="${variant}"`
  if (kind === 'react') {
    const imports = icon.badgeOf
      ? [
          `import { ${icon.badgeOf.base}, withBadge } from '@lazycons/icons'`,
          `const ${icon.id} = withBadge(${icon.badgeOf.base}, '${icon.badgeOf.badge}')`,
        ]
      : [`import { ${icon.id} } from '@lazycons/icons'`]
    return [
      `import { Lazycon } from '@lazycons/react'`,
      ...imports,
      ``,
      `<Lazycon icon={${icon.id}}${style} size={${size}}${anim}${tuneProp(tune)} />`,
    ].join('\n')
  }
  if (kind === 'html') {
    return [
      `<script type="module">`,
      `  import { defineElement } from '@lazycons/core'`,
      `  import * as icons from '@lazycons/icons'`,
      `  defineElement(icons)`,
      `</script>`,
      ``,
      `<lazy-con name="${icon.id}"${style} size="${size}"${anim}></lazy-con>`,
    ].join('\n')
  }
  return toSvg(icon, { size, variant })
}

/** A small speaker glyph for the sound toggle (drawn here, not an icon from the set). */
function Speaker({ on }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M2 6h2.5L8 3v10L4.5 10H2z" fill="currentColor" />
      {on ? (
        <path d="M10.5 5.5c1.2 1.3 1.2 3.7 0 5M12.4 3.8c2.1 2.3 2.1 6.1 0 8.4" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      ) : (
        <path d="M10.6 6.2l3.4 3.6M14 6.2l-3.4 3.6" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      )}
    </svg>
  )
}

/** An icon that plays on hover, and again on every click or tap. */
function Playable({ icon, variant, size, className = '', color = INK, onEnter, label }) {
  const ref = useRef(null)
  return (
    <button
      className={className}
      style={{ color }}
      onClick={() => ref.current?.play()}
      onPointerEnter={onEnter}
      onFocus={onEnter}
      aria-label={label ?? `Play ${icon.name}`}
    >
      <Lazycon ref={ref} icon={icon} variant={variant} size={size} />
    </button>
  )
}

const NAV = [
  ['/', 'Home'],
  ['/icons', 'All icons'],
  ['/docs', 'Docs'],
]

export default function App() {
  const lazy = useSyncExternalStore(subscribe, getState)
  const audio = useAudio()
  const route = useRoute()
  const page = route.startsWith('/icons')
    ? 'icons'
    : route.startsWith('/docs')
      ? 'docs'
      : route.startsWith('/terms')
        ? 'terms'
        : route.startsWith('/privacy')
          ? 'privacy'
          : 'home'
  const [menu, setMenu] = useState(false)
  useEffect(() => {
    document.title = {
      icons: 'All icons · Lazycons',
      docs: 'Docs · Lazycons',
      terms: 'Terms · Lazycons',
      privacy: 'Privacy · Lazycons',
      home: 'Lazycons · Icons for the lazy',
    }[page]
    setMenu(false)
  }, [page, route])
  useEffect(() => {
    if (!menu) return
    const onKey = (e) => e.key === 'Escape' && setMenu(false)
    window.addEventListener('keydown', onKey)
    document.body.classList.add('no-scroll')
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.classList.remove('no-scroll')
    }
  }, [menu])
  const pathOnly = route.split(/[?#]/)[0]

  return (
    <div className={`app${lazy.dozing ? ' is-dozing' : ''}${menu ? ' menu-open' : ''}`}>
      <header className="top">
        <Link className="logo" to="/" aria-label="Lazycons home">
          <span className="logo-mark" aria-hidden="true" dangerouslySetInnerHTML={{ __html: MARK_SVG }} />
          lazycons
        </Link>
        <nav className="top-nav" aria-label="Main">
          <Link to="/docs" className={page === 'docs' ? 'is-on' : ''}>
            Docs
          </Link>
        </nav>
        <button
          className={`sound-toggle${audio.enabled ? ' is-on' : ''}`}
          aria-pressed={audio.enabled}
          aria-label={audio.enabled ? 'Sound on' : 'Sound off'}
          onClick={() => setSoundEnabled(!audio.enabled)}
        >
          <Speaker on={audio.enabled} />
          <span className="sound-label">{audio.enabled ? 'Sound on' : 'Sound off'}</span>
        </button>
        <button className={`menu-btn${menu ? ' is-open' : ''}`} aria-expanded={menu} aria-label={menu ? 'Close menu' : 'Open menu'} onClick={() => setMenu(!menu)}>
          <i />
          <i />
        </button>
      </header>

      <div className={`sheet${menu ? ' is-open' : ''}`} aria-hidden={!menu} onClick={(e) => e.target === e.currentTarget && setMenu(false)}>
        <nav className="sheet-panel" aria-label="Menu">
          {NAV.map(([to, label], i) => (
            <Link key={to} to={to} tabIndex={menu ? 0 : -1} className={`sheet-link${pathOnly === to ? ' is-on' : ''}`} style={{ '--i': i }}>
              {label}
              <span aria-hidden="true">→</span>
            </Link>
          ))}
          <button
            className={`sheet-sound${audio.enabled ? ' is-on' : ''}`}
            tabIndex={menu ? 0 : -1}
            style={{ '--i': NAV.length }}
            onClick={() => setSoundEnabled(!audio.enabled)}
          >
            <Speaker on={audio.enabled} />
            {audio.enabled ? 'Sound on' : 'Sound off'}
            <span className="sheet-switch" aria-hidden="true" />
          </button>
        </nav>
      </div>

      {page === 'icons' ? (
        <AllIcons key={route} />
      ) : page === 'docs' ? (
        <Docs />
      ) : page === 'terms' ? (
        <Terms />
      ) : page === 'privacy' ? (
        <Privacy />
      ) : (
        <Home lazy={lazy} audio={audio} />
      )}

      <footer className="foot">
        Lazycons · icons for the lazy · <Link to="/docs">Docs</Link> · <Link to="/icons">All icons</Link> · <Link to="/terms">Terms</Link> · <Link to="/privacy">Privacy</Link> · MIT · Developed by lazzzydev
      </footer>
    </div>
  )
}

function Home({ lazy, audio }) {
  const [libVariant, setLibVariant] = useState('glass')
  useScrollReveal()
  return (
      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">Lazycons</p>
            <h1>Icons for the lazy.</h1>
            <p className="lede">
              {COUNT} animated icons, five styles, spatial sound. <span>Free, and made in your browser.</span>
            </p>

            <div className="actions">
              <Link className="btn-pill dark" to="/icons">
                Browse icons
              </Link>
              <a className="btn-pill light" href="#features">
                What they do <span aria-hidden="true">→</span>
              </a>
            </div>

            <Install />

            <p className="status">
              <span className={`dot${lazy.dozing ? ' is-dozing' : ''}`} aria-hidden="true" />
              {lazy.dozing ? 'Napping · move to wake them' : lazy.idle.enabled ? 'Awake' : 'Awake · naps off'}
              {audio.enabled && !audio.unlocked && <span className="muted"> · tap anywhere for sound</span>}
            </p>
          </div>

          <HeroTiles asleep={lazy.dozing} />
        </section>

        <Sampler />
        <Boxes onOpen={(v) => navigate(`/icons?s=${v}`)} />
        <Features lazy={lazy} />
        <Library variant={libVariant} setVariant={setLibVariant} />
      </main>
  )
}

function Sampler() {
  const [hovered, setHovered] = useState(featured[0])
  return (
    <section className="sampler" aria-label="Every icon in every style">
      <div className="sampler-head">
        <h2>Sampler</h2>
        <p>
          {hovered.name} <span>{MATERIAL_LABEL[hovered.sound.material]}</span>
        </p>
      </div>
      <div className="sampler-cols">
        {VARIANTS.map((v) => (
          <div key={v.id} className="sampler-col">
            <div className="sampler-grid">
              {featured.map((icon) => (
                <Playable
                  key={icon.id}
                  icon={icon}
                  variant={v.id}
                  size={22}
                  className="sampler-cell"
                  onEnter={() => setHovered(icon)}
                  label={`${icon.name}, ${v.name}`}
                />
              ))}
            </div>
            <p className="sampler-label">{v.name}</p>
          </div>
        ))}
      </div>
    </section>
  )
}


/**
 * The hero wall. The tiles never sit still: now and then a row or a column slides round like a
 * carousel, two tiles trade places, or the whole wall reshuffles, and each tile that lands gives a
 * little silent bounce. A pointer wanders over it too. It all stops while you use the wall
 * yourself, while the page naps, and while the wall is off screen.
 */
const HERO_TILES = HERO_ROWS.flatMap((variant) => featured.map((icon) => ({ icon, variant })))
const WALL_COLS = 6
const rand = (n) => Math.floor(Math.random() * n)
const rotate = (arr, dir) => (dir > 0 ? [arr[arr.length - 1], ...arr.slice(0, -1)] : [...arr.slice(1), arr[0]])
/** One random rearrangement of the first `rows` rows (the ones on screen). */
function reshuffle(order, rows) {
  const o = [...order]
  const pick = Math.random()
  if (pick < 0.38) {
    const at = rand(rows) * WALL_COLS
    o.splice(at, WALL_COLS, ...rotate(o.slice(at, at + WALL_COLS), Math.random() < 0.5 ? 1 : -1))
  } else if (pick < 0.72 && rows > 1) {
    const c = rand(WALL_COLS)
    const idx = Array.from({ length: rows }, (_, k) => k * WALL_COLS + c)
    rotate(idx.map((i) => o[i]), Math.random() < 0.5 ? 1 : -1).forEach((v, k) => (o[idx[k]] = v))
  } else if (pick < 0.9) {
    const n = rows * WALL_COLS
    const x = rand(n)
    const y = (x + 1 + rand(n - 1)) % n
    ;[o[x], o[y]] = [o[y], o[x]]
  } else {
    for (let i = rows * WALL_COLS - 1; i > 0; i--) {
      const j = rand(i + 1)
      ;[o[i], o[j]] = [o[j], o[i]]
    }
  }
  return o
}

function HeroTiles({ asleep }) {
  const wrap = useRef(null)
  const refs = useRef([])
  const before = useRef(null)
  const [cur, setCur] = useState(null)
  const [hands, setHands] = useState(false)
  const [order, setOrder] = useState(() => HERO_TILES.map((_, i) => i))

  // FLIP: every tile glides from where it was to where it now is; one that wraps round fades over
  useLayoutEffect(() => {
    const first = before.current
    if (!first || !wrap.current) return
    before.current = null
    let n = 0
    for (const el of wrap.current.querySelectorAll('.tile')) {
      const was = first.get(el.dataset.i)
      if (!was || !el.offsetParent) continue
      const now = el.getBoundingClientRect()
      const dx = was.left - now.left
      const dy = was.top - now.top
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue
      const delay = n++ * 40
      const far = Math.hypot(dx, dy) > now.width * 1.6
      el.animate(
        far
          ? [
              { opacity: 0, transform: 'scale(0.55)' },
              { opacity: 1, transform: 'scale(1)' },
            ]
          : [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }],
        { duration: far ? 520 : 640, delay, easing: 'cubic-bezier(0.34, 1.32, 0.64, 1)', fill: 'backwards' },
      )
      const i = Number(el.dataset.i)
      setTimeout(() => refs.current[i]?.play({ sound: false }), delay + (far ? 300 : 420))
    }
  }, [order])

  useEffect(() => {
    if (asleep || hands || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let last = -1
    let visible = true
    let stepTimer
    let playTimer
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(wrap.current)
    const step = () => {
      const tiles = wrap.current ? [...wrap.current.querySelectorAll('.tile')].filter((t) => t.offsetParent) : []
      if (visible && !document.hidden && tiles.length > 1) {
        let n = Math.floor(Math.random() * tiles.length)
        if (n === last) n = (n + 1 + Math.floor(Math.random() * (tiles.length - 1))) % tiles.length
        last = n
        const t = tiles[n]
        const i = Number(t.dataset.i)
        setCur({ x: t.offsetLeft + t.offsetWidth * 0.6, y: t.offsetTop + t.offsetHeight * 0.62, i })
        playTimer = setTimeout(() => refs.current[i]?.play({ sound: false }), 480)
      }
      stepTimer = setTimeout(step, 1650)
    }
    stepTimer = setTimeout(step, 700)
    // and every couple of seconds the blocks rearrange themselves
    let ambient
    const shuffle = () => {
      const tiles = wrap.current ? [...wrap.current.querySelectorAll('.tile')] : []
      const shown = tiles.filter((t) => t.offsetParent)
      if (visible && !document.hidden && shown.length > 1) {
        before.current = new Map(tiles.map((t) => [t.dataset.i, t.getBoundingClientRect()]))
        setOrder((o) => reshuffle(o, Math.max(1, Math.floor(shown.length / WALL_COLS))))
      }
      ambient = setTimeout(shuffle, 1900 + Math.random() * 900)
    }
    ambient = setTimeout(shuffle, 1200)
    return () => {
      clearTimeout(stepTimer)
      clearTimeout(playTimer)
      clearTimeout(ambient)
      io.disconnect()
    }
  }, [asleep, hands])

  const shown = cur && !asleep && !hands
  return (
    <div className="hero-wall">
      <div ref={wrap} className="tiles-wrap" onPointerEnter={() => setHands(true)} onPointerLeave={() => setHands(false)}>
        <div className="tiles">
          {order.map((i) => {
            const { icon, variant } = HERO_TILES[i]
            return (
            <button
              key={`${variant}-${icon.id}`}
              data-i={i}
              className={`tile${shown && cur.i === i ? ' is-auto' : ''}`}
              onClick={() => refs.current[i]?.play()}
              aria-label={`Play ${icon.name}`}
            >
              <Lazycon ref={(r) => (refs.current[i] = r)} icon={icon} variant={variant} size={26} />
            </button>
            )
          })}
        </div>
        <span className="wall-blur top" aria-hidden="true" />
        <span className="wall-blur bottom" aria-hidden="true" />
        <span
          className={`ghost-cursor${shown ? ' is-on' : ''}`}
          style={cur ? { transform: `translate(${cur.x}px, ${cur.y}px)` } : undefined}
          aria-hidden="true"
        >
          <svg viewBox="0 0 20 22" width="20" height="22">
            <path
              d="M3 2.2v15.3c0 .8.9 1.2 1.5.7l3.4-3 2.3 5.1c.3.6 1 .9 1.6.6l1.4-.6c.6-.3.9-1 .6-1.6l-2.3-5h4.6c.8 0 1.2-1 .6-1.5L4.6 1.5C4 1 3 1.4 3 2.2Z"
              fill="#1d1d1f"
              stroke="#fff"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>
      <p className="hero-hint">
        <Speaker on /> Click any icon to hear it
      </p>
    </div>
  )
}

/** How to get them: one npm line to copy, and one line to use. */
const INSTALL = {
  react: {
    label: 'React',
    cmd: 'npm i @lazycons/react @lazycons/icons',
    use: '<Lazycon icon={rocket} variant="glass" />',
  },
  html: {
    label: 'HTML',
    cmd: 'npm i @lazycons/core @lazycons/icons',
    use: '<lazy-con name="rocket" variant="glass"></lazy-con>',
  },
}
function Install() {
  const [kind, setKind] = useState('react')
  const [copied, setCopied] = useState(false)
  const it = INSTALL[kind]
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(it.cmd)
      setCopied(true)
      setTimeout(() => setCopied(false), 1400)
    } catch {
      /* no clipboard: the command is still there to select */
    }
  }
  return (
    <div className="install" aria-label="Install">
      <div className="install-kinds" role="tablist">
        {Object.entries(INSTALL).map(([id, k]) => (
          <button key={id} role="tab" aria-selected={kind === id} className={kind === id ? 'is-on' : ''} onClick={() => setKind(id)}>
            {k.label}
          </button>
        ))}
      </div>
      <div className="install-box">
        <code className="install-cmd">
          <span className="install-prompt" aria-hidden="true">$</span>
          {it.cmd}
        </code>
        <button className={`install-copy${copied ? ' is-done' : ''}`} onClick={copy}>
          {copied ? 'Copied' : 'Copy'}
        </button>
        <code className="install-use">{it.use}</code>
      </div>
    </div>
  )
}

/**
 * Spatial sound, drawn as the room it rings in: a little tiled bathroom, seen from the door.
 * Each icon stands on the floor; when it plays, a ring runs out across the tiles from its feet.
 */
const ROOM = [
  { icon: 'bell', x: 22, y: 60, depth: 1 },
  { icon: 'drop', x: 50, y: 38, depth: 0.78 },
  { icon: 'chat', x: 78, y: 60, depth: 1 },
]
function TiledRoom() {
  const [rings, setRings] = useState([0, 0, 0])
  const hit = (i) => setRings((r) => r.map((n, j) => (j === i ? n + 1 : n)))
  return (
    <div className="feature-art room">
      <div className="room-wall" aria-hidden="true" />
      <div className="room-floor" aria-hidden="true" />
      {ROOM.map((s, i) => {
        const icon = { bell, drop, chat }[s.icon]
        return (
          <RoomSpot key={s.icon} icon={icon} x={s.x} y={s.y} depth={s.depth} ring={rings[i]} onHit={() => hit(i)} />
        )
      })}
    </div>
  )
}
function RoomSpot({ icon, x, y, depth, ring, onHit }) {
  const ref = useRef(null)
  return (
    <button
      className="room-spot"
      style={{ left: `${x}%`, top: y, '--d': depth }}
      onPointerEnter={onHit}
      onFocus={onHit}
      onClick={() => {
        ref.current?.play()
        onHit()
      }}
      aria-label={`Play ${icon.name}`}
    >
      {ring > 0 && (
        <span key={ring} className="room-ring" aria-hidden="true">
          <i />
          <i />
        </span>
      )}
      <span className="room-shadow" aria-hidden="true" />
      <Lazycon ref={ref} icon={icon} variant="glass" size={38} />
    </button>
  )
}

/** Naps, as a bed: awake the icon sits up; asleep it lies on the pillow under the blanket. */
function Bed({ lazy }) {
  const asleep = lazy.dozing
  return (
    <div className={`feature-art art-bed${asleep ? ' is-asleep' : ''}`}>
      <div className="bed" aria-hidden="true">
        <svg className="bed-back" viewBox="0 0 200 104">
          <defs>
            <linearGradient id="bed-mat" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="1" stopColor="#e6e6eb" />
            </linearGradient>
          </defs>
          <ellipse cx="100" cy="98" rx="86" ry="5" fill="rgba(0,0,0,.07)" />
          <rect x="16" y="18" width="13" height="80" rx="6.5" fill="#d1d1d6" />
          <rect x="171" y="52" width="13" height="46" rx="6.5" fill="#d1d1d6" />
          <rect x="22" y="64" width="156" height="24" rx="12" fill="url(#bed-mat)" />
          <rect x="34" y="48" width="48" height="20" rx="10" fill="#fff" stroke="#e3e3e8" />
          <path d="M44 58h28" stroke="#ececf0" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span className="bed-sleeper">
          <Lazycon icon={chat} variant="glass" size={38} animate="none" sound={false} />
        </span>
        <svg className="bed-blanket" viewBox="0 0 120 40" preserveAspectRatio="none">
          <defs>
            <linearGradient id="bed-cover" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ececf0" />
              <stop offset="1" stopColor="#d4d4da" />
            </linearGradient>
          </defs>
          <path d="M10 6C40 1 80 1 110 6Q118 8 118 16V30Q118 38 110 38H10Q2 38 2 30V14Q2 7 10 6Z" fill="url(#bed-cover)" />
          <path d="M10 6C40 1 80 1 110 6Q118 8 118 16V18Q60 12 2 18V14Q2 7 10 6Z" fill="#fff" opacity=".85" />
        </svg>
        <span className="bed-z">
          <i>z</i>
          <i>z</i>
          <i>z</i>
        </span>
      </div>
      <div className="bed-row">
        <button className="bed-pill" onClick={() => nap()} disabled={asleep}>
          {asleep ? 'Shh…' : 'Tuck in'}
        </button>
        <button
          className={`bed-pill auto${lazy.idle.enabled ? ' is-on' : ''}`}
          aria-pressed={lazy.idle.enabled}
          onClick={() => setIdle({ enabled: !lazy.idle.enabled })}
        >
          <span className="bed-led" aria-hidden="true" />
          Auto-nap
        </button>
      </div>
    </div>
  )
}

const REDUCED = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** True while the element is on screen: the little demos below only run while someone can see them. */
function useInView(ref) {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
  return seen
}

/** A row of choices with a dark pill that slides (and stretches) from the picked one to the next. */
function SlidePill({ items, value, onChange, label, className = '' }) {
  const ref = useRef(null)
  const [thumb, setThumb] = useState(null)
  const at = items.findIndex((it) => it.id === value)
  useLayoutEffect(() => {
    const box = ref.current
    if (!box) return
    const measure = () => {
      const b = box.querySelectorAll('button')[at]
      if (b) setThumb({ x: b.offsetLeft, w: b.offsetWidth })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(box)
    return () => ro.disconnect()
  }, [at])
  return (
    <div className={`slide-pill ${className}`} role="radiogroup" aria-label={label} ref={ref}>
      <span
        className="slide-thumb"
        aria-hidden="true"
        style={thumb ? { width: thumb.w, transform: `translateX(${thumb.x}px)` } : { opacity: 0 }}
      />
      {items.map((it, i) => (
        <button key={it.id} role="radio" aria-checked={i === at} className={i === at ? 'is-on' : ''} onClick={() => onChange(it.id)}>
          {it.name}
        </button>
      ))}
    </div>
  )
}

/**
 * Five styles, one sofa: it changes style every so often and gives a little silent bounce each time,
 * as if someone just sat down. Pick a style yourself and it sits there a while (with sound).
 */
function StyleSofa({ lazy }) {
  const ref = useRef(null)
  const iconRef = useRef(null)
  const [pick, setPick] = useState({ i: 0, by: 'auto' })
  const holdUntil = useRef(0)
  const run = useInView(ref) && !lazy.dozing && !REDUCED
  useEffect(() => {
    if (!run) return
    const t = setInterval(() => {
      if (performance.now() < holdUntil.current) return
      setPick((p) => ({ i: (p.i + 1) % VARIANTS.length, by: 'auto' }))
    }, 1500)
    return () => clearInterval(t)
  }, [run])
  useEffect(() => {
    const id = requestAnimationFrame(() => iconRef.current?.play({ sound: pick.by === 'user' }))
    return () => cancelAnimationFrame(id)
  }, [pick])
  const choose = (i) => {
    holdUntil.current = performance.now() + 4500
    setPick({ i, by: 'user' })
  }
  const v = VARIANTS[pick.i]
  return (
    <div className="feature-art art-sofa" ref={ref}>
      <button className="sofa-stage" onClick={() => iconRef.current?.play()} aria-label={`Sofa, ${v.name}`}>
        <Lazycon key={v.id} ref={iconRef} icon={byId.sofa} variant={v.id} size={84} animate="none" className="sofa-icon" />
        <span className="sofa-shadow" aria-hidden="true" />
      </button>
      <SlidePill label="Style" items={VARIANTS} value={v.id} onChange={(id) => choose(VARIANTS.findIndex((s) => s.id === id))} />
    </div>
  )
}

/** A motion for each: the alarm rings, someone hits snooze, it dozes a little, then rings again. */
const RING_FOR = 1700
const SNOOZE_FOR = 2600
function SnoozeAlarm({ lazy }) {
  const ref = useRef(null)
  const alarmRef = useRef(null)
  const [snoozed, setSnoozed] = useState(false)
  const run = useInView(ref) && !lazy.dozing && !REDUCED
  useEffect(() => {
    if (!run) return
    const timers = []
    const later = (fn, ms) => timers.push(setTimeout(fn, ms))
    if (snoozed) later(() => setSnoozed(false), SNOOZE_FOR)
    else {
      for (let t = 0; t < RING_FOR; t += 420) later(() => alarmRef.current?.play({ sound: false }), t + 150)
      later(() => setSnoozed(true), RING_FOR + 400)
    }
    return () => timers.forEach(clearTimeout)
  }, [run, snoozed])
  const ringing = run && !snoozed
  return (
    <div className={`feature-art art-alarm${snoozed ? ' is-snoozed' : ''}${ringing ? ' is-ringing' : ''}`} ref={ref}>
      <button
        className="alarm-stage"
        onClick={() => {
          alarmRef.current?.play()
          setSnoozed(false)
        }}
        aria-label="Ring the alarm"
      >
        <span className="alarm-buzz" aria-hidden="true">
          <i />
          <i />
        </span>
        <Lazycon ref={alarmRef} icon={byId.alarm} variant="glass" size={64} animate="none" />
        <span className="alarm-z" aria-hidden="true">
          <i>z</i>
          <i>z</i>
          <i>z</i>
        </span>
      </button>
      <button className="bed-pill" onClick={() => setSnoozed(true)} disabled={snoozed}>
        {snoozed ? '5 more minutes…' : 'Snooze'}
      </button>
    </div>
  )
}

/**
 * A sound for each: every icon is made of something, and the scope draws the shape of its sound,
 * left to right, as it rings out: the long ring of brass, the two clicks of a shutter, a drip and its echo.
 */
const VOICES = ['bell', 'coffee', 'camera', 'lock', 'drop', 'rocket'].map((id) => byId[id]).filter(Boolean)
const BARS = 96
const after = (t, at, k) => (t >= at ? Math.exp(-(t - at) * k) : 0)
const SHAPES = {
  metal: (t) => Math.exp(-t * 2.4) * (0.78 + 0.22 * Math.cos(t * 34)),
  bubble: (t) => Math.exp(-t * 5.5) * (0.5 + 0.5 * Math.abs(Math.sin(t * 24))),
  shutter: (t) => after(t, 0, 24) + 0.85 * after(t, 0.24, 22),
  latch: (t) => 0.95 * after(t, 0, 30) + 0.7 * after(t, 0.13, 18),
  drip: (t) => Math.exp(-t * 8) * (0.55 + 0.45 * Math.sin(t * 46) ** 2) + 0.4 * after(t, 0.42, 12),
  rocket: (t) => (t < 0.32 ? 0.2 + (t / 0.32) * 0.8 : Math.exp(-(t - 0.32) * 2.4)),
}
function waveOf(material) {
  const shape = SHAPES[material] ?? SHAPES.bubble
  let seed = material.length * 97
  const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  return Array.from({ length: BARS }, (_, i) => Math.max(0.015, Math.min(1, shape(i / BARS) * (0.8 + 0.2 * noise()))))
}
function SoundScope() {
  const [sel, setSel] = useState(0)
  const [hit, setHit] = useState(0)
  const refs = useRef([])
  const voice = VOICES[sel]
  const wave = useMemo(() => waveOf(voice.sound.material), [voice])
  const trigger = (i) => {
    setSel(i)
    setHit((h) => h + 1)
    refs.current[i]?.play()
  }
  return (
    <div className="feature-art art-scope">
      <div className="scope" aria-hidden="true">
        <span className="scope-name">
          {voice.name} <b>{MATERIAL_LABEL[voice.sound.material]}</b>
        </span>
        <div className="scope-bars" key={hit}>
          {wave.map((a, i) => (
            <i key={i} style={{ '--h': a.toFixed(3), '--i': i }} />
          ))}
        </div>
      </div>
      <div className="voices">
        {VOICES.map((icon, i) => (
          <button
            key={icon.id}
            className={`voice${i === sel ? ' is-on' : ''}`}
            onPointerEnter={(e) => e.pointerType === 'mouse' && trigger(i)}
            onClick={() => trigger(i)}
            aria-label={`Play ${icon.name}, ${MATERIAL_LABEL[icon.sound.material]}`}
          >
            <Lazycon ref={(el) => (refs.current[i] = el)} icon={icon} variant="glass" size={34} animate="none" />
            <span>{MATERIAL_LABEL[icon.sound.material]}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function Features({ lazy }) {
  const lazyRef = useRef(null)
  return (
    <section className="features" id="features" aria-label="What they do">
      <article className="feature wide">
        <div className="feature-art art-wall">
          {featured.map((icon) => (
            <Playable key={icon.id} icon={icon} variant="glass" size={40} className="wall-cell" />
          ))}
        </div>
        <h3>{COUNT} icons</h3>
        <p>Everyday interface icons on a 24 px grid.</p>
      </article>

      <article className="feature">
        <StyleSofa lazy={lazy} />
        <h3>Five styles</h3>
        <p>One sofa, five ways to sit on it.</p>
      </article>

      <article className="feature">
        <SnoozeAlarm lazy={lazy} />
        <h3>A motion for each</h3>
        <p>Real spring physics. It rings, you hit snooze, it rings again.</p>
      </article>

      <article className="feature wide">
        <SoundScope />
        <h3>A sound for each</h3>
        <p>Every icon is made of something: brass, a bubble, a shutter, a latch. Tap one and watch it ring out.</p>
      </article>

      <article className="feature">
        <TiledRoom />
        <h3>Spatial sound</h3>
        <p>Every hit rings in a small tiled room. Tap one, headphones on.</p>
      </article>

      <article className="feature">
        <div className="feature-art art-lazy">
          <Lazycon ref={lazyRef} icon={bell} variant="glass" size={44} />
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={lazy.laziness}
            onChange={(e) => setLaziness(e.target.value)}
            onPointerUp={() => lazyRef.current?.play()}
            aria-label="Laziness"
            aria-valuetext={lazinessWord(lazy.laziness)}
          />
          <span className="lazy-word">{lazinessWord(lazy.laziness)}</span>
        </div>
        <h3>Laziness</h3>
        <p>Slide it. Everything moves slower and sounds lower.</p>
      </article>

      <article className="feature">
        <Bed lazy={lazy} />
        <h3>They nap</h3>
        <p>Leave the page alone and they doze off.</p>
      </article>

      <article className="feature">
        <div className="feature-art art-ui">
          <div className="composer">
            <button className="cmp-btn" aria-label="Attach a file">
              <Lazycon icon={paperclip} variant="outline" size={18} />
            </button>
            <input className="cmp-input" placeholder="Say something lazy…" aria-label="Message" />
            <button className="cmp-btn" aria-label="Emoji">
              <Lazycon icon={smile} variant="outline" size={18} />
            </button>
            <button className="cmp-btn" aria-label="Record a voice note">
              <Lazycon icon={mic} variant="outline" size={18} />
            </button>
            <button className="cmp-btn send" aria-label="Send">
              <Lazycon icon={send} variant="solid" size={16} />
            </button>
          </div>
          <p className="cmp-hint">
            <kbd>Tab</kbd> walks through them
          </p>
        </div>
        <h3>Inside your buttons</h3>
        <p>They play on hover and on Tab.</p>
      </article>
    </section>
  )
}

/**
 * In the box: every icon comes in five styles. Two ways to show it, picked with the pill up top:
 * a TV you flip through with a remote, and a chest of drawers.
 * Each one surfs through the styles by itself while it's on screen, and stops while you're using it.
 */
const SHOW_IDS = ['bell', 'heart', 'rocket', 'chat', 'star', 'camera', 'sun', 'moon']
const SHOW = SHOW_IDS.map((id) => byId[id]).filter(Boolean)
/** When you pick a style, the heart is the one you hear. */
const VOICE = Math.max(0, SHOW.findIndex((icon) => icon.id === 'heart'))
const BOX_CONCEPTS = [
  { id: 'tv', name: 'Channels', title: 'five channels', line: 'Flip through the styles without getting up. Every icon, all moving, all with sound.' },
  { id: 'drawers', name: 'Drawers', title: 'five drawers', line: 'One drawer per style. Pull one out and every icon is folded inside, moving and with sound.' },
]
const nextStyle = (id) => VARIANTS[(VARIANTS.findIndex((v) => v.id === id) + 1) % VARIANTS.length].id

/** Plays a row of icons one after another, silently, whenever the style changes (the heart aloud if you picked it). */
function usePlayRow(refs, sel, from = 240) {
  useEffect(() => {
    const aloud = sel.by === 'user'
    // the heart you picked answers right away; the rest follow once the picture is up
    const timers = refs.current.map((r, i) =>
      setTimeout(() => r?.play({ sound: aloud && i === VOICE }), aloud && i === VOICE ? 0 : from + i * 70),
    )
    return () => timers.forEach(clearTimeout)
  }, [refs, sel, from])
}

function Boxes({ onOpen }) {
  const ref = useRef(null)
  const [concept, setConcept] = useState('tv')
  const [sel, setSel] = useState({ id: 'glass', by: 'auto' })
  const holdUntil = useRef(0)
  const seen = useInView(ref)
  useEffect(() => {
    if (!seen || REDUCED) return
    const t = setInterval(() => {
      if (performance.now() < holdUntil.current) return
      setSel((s) => ({ id: nextStyle(s.id), by: 'auto' }))
    }, 2800)
    return () => clearInterval(t)
  }, [seen])
  const hold = (ms = 6000) => (holdUntil.current = performance.now() + ms)
  const pick = (id) => {
    hold()
    setSel({ id, by: 'user' })
  }
  const name = VARIANTS.find((v) => v.id === sel.id)?.name
  const c = BOX_CONCEPTS.find((x) => x.id === concept)
  const Scene = { tv: TvScene, drawers: DrawerScene }[concept]
  return (
    <section className="boxes" aria-label="In the box">
      <div className="boxes-head">
        <h2>In the box</h2>
        <SlidePill label="How to show it" items={BOX_CONCEPTS} value={concept} onChange={setConcept} />
      </div>
      <div className="box-card">
        <div className="box-stage" ref={ref} onPointerEnter={() => hold(60000)} onPointerLeave={() => hold(1500)}>
          <div className="box-head">
            <p>
              {name} <span>· every icon in this style</span>
            </p>
            <button className="btn-pill white small" onClick={() => onOpen(sel.id)}>
              Open in library
            </button>
          </div>
          <Scene key={concept} sel={sel} pick={pick} />
        </div>
        <h3>
          {COUNT} icons, {c.title}
        </h3>
        <p>{c.line}</p>
      </div>
    </section>
  )
}

/** A: an old TV with rabbit ears, and a remote with a button per style. Changing channel crackles a little. */
function TvScene({ sel, pick }) {
  const refs = useRef([])
  usePlayRow(refs, sel, 320)
  const ch = VARIANTS.findIndex((v) => v.id === sel.id)
  return (
    <div className="scene tv-scene">
      <div className="tv">
        <span className="tv-ears" aria-hidden="true">
          <i />
          <i />
        </span>
        <div className="tv-body">
          <div className="tv-screen">
            <div className="tv-picture" key={sel.id}>
              <div className="tv-grid">
                {SHOW.map((icon, i) => (
                  <Lazycon key={icon.id} ref={(r) => (refs.current[i] = r)} icon={icon} variant={sel.id} size={28} animate="none" />
                ))}
              </div>
              <span className="tv-osd">
                CH {ch + 1} · {VARIANTS[ch].name.toUpperCase()}
              </span>
              <span className="tv-static" aria-hidden="true" />
            </div>
          </div>
          <div className="tv-side" aria-hidden="true">
            <i />
            <i />
            <span />
          </div>
        </div>
        <span className="tv-legs" aria-hidden="true">
          <i />
          <i />
        </span>
      </div>
      <div className="remote" role="radiogroup" aria-label="Channel">
        <span className="remote-led" aria-hidden="true" />
        {VARIANTS.map((v, i) => (
          <button
            key={v.id}
            role="radio"
            aria-checked={i === ch}
            aria-label={`Channel ${i + 1}, ${v.name}`}
            className={i === ch ? 'is-on' : ''}
            onClick={() => pick(v.id)}
          >
            {i + 1}
          </button>
        ))}
        <span className="remote-brand" aria-hidden="true">
          lazy
        </span>
      </div>
    </div>
  )
}

/** B: a chest of five drawers, one per style. The picked one slides out and its icons peek over the edge. */
function DrawerScene({ sel, pick }) {
  const refs = useRef([])
  const open = VARIANTS.findIndex((v) => v.id === sel.id)
  usePlayRow(refs, sel, 300)
  return (
    <div className="scene chest-scene">
      <div className="chest">
        <span className="chest-top" aria-hidden="true" />
        {VARIANTS.map((v, d) => (
          <div key={v.id} className={`chest-drawer${d === open ? ' is-open' : ''}`}>
            <div className="chest-inside">
              <div className="chest-row">
                {SHOW.slice(0, 7).map((icon, i) => (
                  <Lazycon
                    key={icon.id}
                    ref={d === open ? (r) => (refs.current[i] = r) : undefined}
                    icon={icon}
                    variant={v.id}
                    size={24}
                    animate="none"
                  />
                ))}
              </div>
            </div>
            <button className="chest-front" onClick={() => pick(v.id)} aria-pressed={d === open} aria-label={`${v.name} drawer`}>
              <span className="chest-label">{v.name}</span>
              <span className="chest-knob" aria-hidden="true" />
            </button>
          </div>
        ))}
        <span className="chest-legs" aria-hidden="true">
          <i />
          <i />
        </span>
      </div>
    </div>
  )
}

/** The home page's library is a peek: a dozen icons not already shown above, in any style. The whole set has its own page. */
const PEEK_IDS = ['cloud', 'leaf', 'umbrella', 'home', 'music', 'coffee', 'gift', 'mail', 'pizza', 'cat', 'plane', 'trophy']
const PEEK = PEEK_IDS.map((id) => byId[id]).filter(Boolean)

function Library({ variant, setVariant }) {
  const [query, setQuery] = useState('')
  // a link into the full library, keeping the style picked here
  const libraryUrl = (q) => {
    const p = new URLSearchParams()
    if (variant !== 'glass') p.set('s', variant)
    if (q) p.set('q', q)
    const s = p.toString()
    return s ? `/icons?${s}` : '/icons'
  }

  return (
    <section className="library" id="library" aria-label="Library">
      <div className="library-head">
        <h2>
          Library <Link className="see-all" to={libraryUrl()}>See all {COUNT} →</Link>
        </h2>
        <form
          className="find"
          role="search"
          onSubmit={(e) => {
            e.preventDefault()
            navigate(libraryUrl(query.trim()))
          }}
        >
          <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="7" cy="7" r="4.8" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="M10.6 10.6L14 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            placeholder={`Search ${COUNT} icons`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search icons"
            enterKeyHint="search"
          />
        </form>
        <div className="toolbar" role="group" aria-label="Display options">
          <Seg label="Style" items={VARIANTS.map((v) => [v.id, v.name])} value={variant} onChange={setVariant} />
        </div>
      </div>

      <div className="grid peek">
        {PEEK.map((icon) => (
          <Link key={icon.id} className="card" to={libraryUrl(icon.id)}>
            <span className="card-stage">
              <Lazycon icon={icon} variant={variant} size={32} />
            </span>
            <span className="card-name">{icon.name}</span>
          </Link>
        ))}
      </div>

      <div className="peek-more">
        <p>Search all {COUNT}, filter by group, tune how each one moves and sounds, and copy the code.</p>
        <Link className="btn-pill dark" to={libraryUrl()}>
          Browse all {COUNT} icons <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  )
}

/** Page numbers around the current one, the first and the last; gaps become "…". */
function pageList(page, pages) {
  const keep = new Set([0, pages - 1, page - 1, page, page + 1])
  const out = []
  for (let p = 0; p < pages; p++) {
    if (keep.has(p)) out.push(p)
    else if (out[out.length - 1] !== '…') out.push('…')
  }
  return out
}

function Pager({ page, pages, total, onPage, per = PAGE }) {
  const from = page * per + 1
  const to = Math.min(total, from + per - 1)
  return (
    <nav className="pager" aria-label="Pages">
      <span className="pager-count">
        {from}–{to} of {total.toLocaleString('en-US')}
      </span>
      <div className="pager-pages">
        <button onClick={() => onPage(page - 1)} disabled={page === 0} aria-label="Previous page">
          ‹
        </button>
        {pageList(page, pages).map((p, i) =>
          p === '…' ? (
            <span key={`gap${i}`} className="pager-gap">
              …
            </span>
          ) : (
            <button key={p} className={p === page ? 'is-on' : ''} aria-current={p === page ? 'page' : undefined} onClick={() => onPage(p)}>
              {p + 1}
            </button>
          ),
        )}
        <button onClick={() => onPage(page + 1)} disabled={page === pages - 1} aria-label="Next page">
          ›
        </button>
      </div>
    </nav>
  )
}

function Seg({ label, items, value, onChange }) {
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {items.map(([id, text]) => (
        <button key={id} role="radio" aria-checked={value === id} className={value === id ? 'is-on' : ''} onClick={() => onChange(id)}>
          {text}
        </button>
      ))}
    </div>
  )
}

function Detail({ icon, variant, onVariant, color, size, trigger, tune, onTune, previewRef }) {
  const [tab, setTab] = useState('react')
  const [copied, setCopied] = useState(false)
  const code = useMemo(() => snippet(tab, icon, size, trigger, tune, variant), [tab, icon, size, trigger, tune, variant])
  const isDefault = TUNERS.every((t) => tune[t.key] === DEFAULT_TUNE[t.key])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1400)
    } catch {
      setCopied(false)
    }
  }
  const replay = () => previewRef.current?.play()

  return (
    <aside className="detail" aria-label={`${icon.name} details`}>
      <button className="stage" style={{ color }} onClick={() => trigger !== 'click' && replay()} aria-label={`Play ${icon.name}`}>
        <Lazycon ref={previewRef} icon={icon} variant={variant} size={104} animate={trigger === 'mount' ? 'hover' : trigger} tune={tune} />
      </button>

      <div className="detail-head">
        <h3>{icon.name}</h3>
        <span>{MATERIAL_LABEL[icon.sound.material]}</span>
      </div>

      <div className="styles" role="radiogroup" aria-label={`${icon.name} styles`}>
        {VARIANTS.map((v) => (
          <button
            key={v.id}
            role="radio"
            aria-checked={variant === v.id}
            aria-label={v.name}
            title={v.name}
            className={`style-pick${variant === v.id ? ' is-on' : ''}`}
            style={{ color }}
            onClick={() => onVariant(v.id)}
          >
            <Lazycon icon={icon} variant={v.id} size={26} tune={tune} />
          </button>
        ))}
      </div>

      <div className="tuner">
        {TUNERS.map((t) => (
          <label key={t.key} className="slider">
            <span>{t.label}</span>
            <input
              type="range"
              min={t.min}
              max={t.max}
              step="0.05"
              value={tune[t.key]}
              onChange={(e) => onTune({ ...tune, [t.key]: Number(e.target.value) })}
              onPointerUp={replay}
              onKeyUp={replay}
            />
            <output>{Number(tune[t.key]).toFixed(2)}</output>
          </label>
        ))}
        <button className="reset" onClick={() => onTune(DEFAULT_TUNE)} disabled={isDefault}>
          Reset
        </button>
      </div>

      <div className="code">
        <div className="tabs" role="tablist">
          {[
            ['react', 'React'],
            ['html', 'HTML'],
            ['svg', 'SVG'],
          ].map(([id, label]) => (
            <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'is-on' : ''} onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
          <button className="copy" onClick={copy}>
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
        <pre>
          <code>{code}</code>
        </pre>
      </div>
    </aside>
  )
}

/* ---------------------------------------------------------------- routing (two pages, no library) */

const currentPath = () => location.pathname + location.search
function navigate(path) {
  if (path === currentPath()) return
  history.pushState(null, '', path)
  window.dispatchEvent(new PopStateEvent('popstate'))
  window.scrollTo(0, 0)
}
/** An anchor that changes page without reloading (ctrl/cmd-click still opens a new tab). */
function Link({ to, children, ...rest }) {
  return (
    <a
      href={to}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
        e.preventDefault()
        navigate(to)
      }}
      {...rest}
    >
      {children}
    </a>
  )
}
function useRoute() {
  const [path, setPath] = useState(currentPath)
  useEffect(() => {
    const on = () => setPath(currentPath())
    window.addEventListener('popstate', on)
    return () => window.removeEventListener('popstate', on)
  }, [])
  return path
}

/* ---------------------------------------------------------------- the all-icons page */

/** The icons' own categories, gathered into a few groups people actually look for. */
const GROUPS = [
  ['interface', 'Interface', ['interface', 'layout', 'editing', 'text']],
  ['arrows', 'Arrows', ['arrows', 'navigation']],
  ['communication', 'Talk', ['communication', 'social']],
  ['people', 'People', ['people']],
  ['work', 'Files & work', ['files', 'office', 'data', 'development', 'tech']],
  ['devices', 'Devices', ['devices']],
  ['media', 'Media & games', ['media', 'play']],
  ['money', 'Money & shop', ['commerce', 'money']],
  ['weather', 'Weather', ['weather']],
  ['nature', 'Nature', ['nature']],
  ['food', 'Food & drink', ['food', 'drink']],
  ['home', 'Home', ['home']],
  ['travel', 'Travel & places', ['travel', 'places']],
  ['sports', 'Sports', ['sports']],
  ['care', 'Health & safety', ['health', 'safety', 'security', 'science']],
  ['tools', 'Design & tools', ['design', 'tools']],
]
const GROUP_OF = Object.fromEntries(GROUPS.flatMap(([id, , cats]) => cats.map((c) => [c, id])))
const groupOf = (icon) => GROUP_OF[icon.category] ?? 'other'
const PER_PAGE = 60

/**
 * A row that scrolls sideways: arrows at the ends (only where there is more to see), and the mouse
 * wheel scrolls it sideways while the pointer is over it, so it works on a desktop without a trackpad.
 */
function Rail({ children }) {
  const ref = useRef(null)
  const glide = useRef(null)
  const [ends, setEnds] = useState({ left: false, right: false, more: false })
  useEffect(() => {
    const el = ref.current
    let raf = 0
    let target = el.scrollLeft
    const max = () => el.scrollWidth - el.clientWidth
    const update = () => {
      const left = el.scrollLeft > 2
      const right = el.scrollLeft < max() - 2
      const more = max() > 2
      setEnds((prev) => (prev.left === left && prev.right === right && prev.more === more ? prev : { left, right, more }))
    }
    // one gentle loop for arrows and wheel: ease toward the target, slowing as it arrives
    const step = () => {
      const d = target - el.scrollLeft
      if (Math.abs(d) < 0.5) {
        el.scrollLeft = target
        raf = 0
        return
      }
      el.scrollLeft += d * 0.16
      raf = requestAnimationFrame(step)
    }
    glide.current = (by) => {
      target = Math.max(0, Math.min(max(), (raf ? target : el.scrollLeft) + by))
      if (!raf) raf = requestAnimationFrame(step)
    }
    const onWheel = (e) => {
      if (max() <= 0 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      const from = raf ? target : el.scrollLeft
      if ((e.deltaY < 0 && from <= 0) || (e.deltaY > 0 && from >= max() - 1)) return // the row ran out: let the page scroll
      e.preventDefault()
      glide.current(e.deltaY * (e.deltaMode === 1 ? 32 : 1))
    }
    update()
    el.addEventListener('scroll', update, { passive: true })
    el.addEventListener('wheel', onWheel, { passive: false })
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('scroll', update)
      el.removeEventListener('wheel', onWheel)
      ro.disconnect()
    }
  }, [])
  const go = (dir) => glide.current?.(dir * ref.current.clientWidth * 0.7)
  return (
    <div className={`rail${ends.left ? ' can-left' : ''}${ends.right ? ' can-right' : ''}${ends.more ? ' has-more' : ''}`}>
      <div ref={ref} className="chips" role="tablist" aria-label="Categories">
        {children}
      </div>
      {ends.more && (
        <div className="rail-arrows">
          <button className="rail-arrow" onClick={() => go(-1)} disabled={!ends.left} aria-label="Previous categories">
            ‹
          </button>
          <button className="rail-arrow" onClick={() => go(1)} disabled={!ends.right} aria-label="More categories">
            ›
          </button>
        </div>
      )}
    </div>
  )
}

function AllIcons() {
  const params = new URLSearchParams(location.search)
  const [variant, setVariant] = useState(VARIANTS.some((v) => v.id === params.get('s')) ? params.get('s') : 'glass')
  const [group, setGroup] = useState(params.get('c') ?? 'all')
  const [query, setQuery] = useState(params.get('q') ?? '')
  const [badges, setBadges] = useState(params.get('b') !== '0')
  const [size, setSize] = useState(32)
  const [color, setColor] = useState(INKS[0].value)
  const [page, setPage] = useState(0)
  const [openId, setOpenId] = useState(null)
  const [tunes, setTunes] = useState({})
  const previewRef = useRef(null)
  const gridTop = useRef(null)
  const q = query.trim().toLowerCase()

  // keep the URL in step, so a view can be shared
  useEffect(() => {
    const p = new URLSearchParams()
    if (variant !== 'glass') p.set('s', variant)
    if (group !== 'all') p.set('c', group)
    if (q) p.set('q', q)
    if (!badges) p.set('b', '0')
    const s = p.toString()
    history.replaceState(null, '', `/icons${s ? `?${s}` : ''}`)
  }, [variant, group, q, badges])

  const pool = useMemo(() => icons.filter((i) => (badges || !i.badgeOf) && matches(i, q)), [badges, q])
  const counts = useMemo(() => {
    const c = { all: pool.length }
    for (const i of pool) c[groupOf(i)] = (c[groupOf(i)] ?? 0) + 1
    return c
  }, [pool])
  const shown = group === 'all' ? pool : pool.filter((i) => groupOf(i) === group)
  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE))
  const open = openId ? byId[openId] : null
  const reset = () => setPage(0)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpenId(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <main className="all">
      <div className="all-head">
        <p className="eyebrow">
          <Link to="/">Lazycons</Link> / Icons
        </p>
        <h1>
          All icons <span>{pool.length.toLocaleString('en-US')}</span>
        </h1>
        <label className="find big">
          <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="7" cy="7" r="4.8" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="M10.6 10.6L14 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            autoFocus
            placeholder="Search rocket, folder plus, coffee…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              reset()
            }}
            aria-label="Search icons"
          />
        </label>
      </div>

      <Rail>
        {[['all', 'All'], ...GROUPS.map(([id, label]) => [id, label]), ['other', 'Other']]
          .filter(([id]) => id === 'all' || counts[id])
          .map(([id, label]) => (
            <button
              key={id}
              role="tab"
              aria-selected={group === id}
              className={`chip${group === id ? ' is-on' : ''}`}
              onClick={() => {
                setGroup(id)
                reset()
              }}
            >
              {label}
              <span>{(counts[id] ?? 0).toLocaleString('en-US')}</span>
            </button>
          ))}
      </Rail>

      <div className="all-bar" ref={gridTop}>
        <div className="seg style-seg" role="radiogroup" aria-label="Style">
          {VARIANTS.map((v) => (
            <button key={v.id} role="radio" aria-checked={variant === v.id} aria-label={v.name} title={v.name} className={variant === v.id ? 'is-on' : ''} onClick={() => setVariant(v.id)}>
              <span dangerouslySetInnerHTML={{ __html: toSvg(heart, { variant: v.id, size: 16 }) }} />
              <span className="seg-label">{v.name}</span>
            </button>
          ))}
        </div>
        <Seg label="Size" items={SIZES.map((s) => [s, s])} value={size} onChange={setSize} />
        <div className="inks" role="radiogroup" aria-label="Colour">
          {INKS.map((c) => (
            <button
              key={c.value}
              role="radio"
              aria-checked={color === c.value}
              aria-label={c.name}
              title={c.name}
              className={`ink${color === c.value ? ' is-on' : ''}`}
              style={{ '--c': c.value }}
              onClick={() => setColor(c.value)}
            />
          ))}
        </div>
        <button
          className={`bed-pill auto badge-toggle${badges ? ' is-on' : ''}`}
          aria-pressed={badges}
          onClick={() => {
            setBadges(!badges)
            reset()
          }}
        >
          <span className="bed-led" aria-hidden="true" />
          Badges
        </button>
      </div>

      <div className="all-grid">
        {!shown.length && <p className="empty">Nothing called “{query}”.</p>}
        {shown.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE).map((icon) => (
          <button
            key={icon.id}
            className={`all-tile${icon.id === openId ? ' is-open' : ''}`}
            style={{ color }}
            onClick={() => setOpenId(icon.id)}
            aria-label={icon.name}
          >
            <Lazycon icon={icon} variant={variant} size={size} tune={tunes[icon.id]} />
            <span className="all-name">{icon.name}</span>
          </button>
        ))}
      </div>
      {pages > 1 && (
        <Pager
          page={page}
          pages={pages}
          total={shown.length}
          per={PER_PAGE}
          onPage={(p) => {
            setPage(p)
            gridTop.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }}
        />
      )}

      <div className={`drawer${open ? ' is-open' : ''}`} aria-hidden={!open}>
        <div className="drawer-scrim" onClick={() => setOpenId(null)} />
        {open && (
          <div className="drawer-panel" role="dialog" aria-label={`${open.name} details`}>
            <button className="drawer-close" onClick={() => setOpenId(null)} aria-label="Close">
              ×
            </button>
            <Detail
              key={open.id}
              icon={open}
              variant={variant}
              onVariant={setVariant}
              color={color}
              size={size}
              trigger="hover"
              tune={tunes[open.id] ?? DEFAULT_TUNE}
              onTune={(t) => setTunes((prev) => ({ ...prev, [open.id]: t }))}
              previewRef={previewRef}
            />
          </div>
        )}
      </div>
    </main>
  )
}

/* ---------------------------------------------------------------- docs */

const DOC_SECTIONS = [
  ['start', 'Get started'],
  ['react', 'React'],
  ['html', 'HTML'],
  ['styles', 'Styles'],
  ['badges', 'Badges'],
  ['motion', 'Motion'],
  ['sound', 'Sound'],
  ['lazy', 'The lazy part'],
  ['svg', 'Plain SVG'],
  ['size', 'Bundle size'],
  ['license', 'License'],
]

function Code({ children }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(children)
      setCopied(true)
      setTimeout(() => setCopied(false), 1400)
    } catch {
      /* select it by hand */
    }
  }
  return (
    <div className="doc-code">
      <button className={`install-copy${copied ? ' is-done' : ''}`} onClick={copy}>
        {copied ? 'Copied' : 'Copy'}
      </button>
      <pre>
        <code>{children}</code>
      </pre>
    </div>
  )
}

function Props({ rows }) {
  return (
    <div className="doc-table" role="table">
      {rows.map(([name, type, note]) => (
        <div className="doc-row" role="row" key={name}>
          <code role="cell">{name}</code>
          <span role="cell" className="doc-type">
            {type}
          </span>
          <span role="cell">{note}</span>
        </div>
      ))}
    </div>
  )
}

function Docs() {
  const [active, setActive] = useState(DOC_SECTIONS[0][0])
  useEffect(() => {
    const els = DOC_SECTIONS.map(([id]) => document.getElementById(id)).filter(Boolean)
    const io = new IntersectionObserver(
      (entries) => {
        const seen = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (seen[0]) setActive(seen[0].target.id)
      },
      { rootMargin: '-80px 0px -60% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  const jump = (id) => (e) => {
    e.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    history.replaceState(null, '', `/docs#${id}`)
  }
  const folder = byId.folder ?? bell

  return (
    <main className="docs">
      <aside className="doc-toc" aria-label="On this page">
        <p className="doc-toc-title">Docs</p>
        {DOC_SECTIONS.map(([id, label]) => (
          <a key={id} href={`#${id}`} onClick={jump(id)} className={active === id ? 'is-on' : ''}>
            {label}
          </a>
        ))}
      </aside>

      <article className="doc-body">
        <p className="eyebrow">
          <Link to="/">Lazycons</Link> / Docs
        </p>
        <h1>Docs</h1>
        <p className="doc-lede">
          Everything you need to drop {COUNT} moving, sounding icons into a page. It takes about a minute, which suits the lazy.
        </p>

        <section id="start">
          <h2>Get started</h2>
          <p>Pick React or plain HTML. Both need the icons package; React pulls in the core for you.</p>
          <Code>{`npm i @lazycons/react @lazycons/icons`}</Code>
          <Code>{`npm i @lazycons/core @lazycons/icons`}</Code>
          <p className="doc-note">Free and MIT licensed. No account, no key, no network calls: the sound is made in the browser.</p>
        </section>

        <section id="react">
          <h2>React</h2>
          <Code>{`import { Lazycon } from '@lazycons/react'
import { rocket, bell } from '@lazycons/icons'

export function Toolbar() {
  return (
    <>
      <Lazycon icon={rocket} variant="glass" size={32} />
      <Lazycon icon={bell} animate="click" label="Notifications" />
    </>
  )
}`}</Code>
          <Props
            rows={[
              ['icon', 'object', 'Any icon from @lazycons/icons.'],
              ['variant', "'solid' | 'outline' | 'duotone' | 'glass' | 'pillow'", "Default 'solid'."],
              ['size', 'number', 'Pixels. Default 24 (the grid).'],
              ['animate', "'hover' | 'click' | 'mount' | 'none'", "When it plays. Default 'hover' (also on keyboard focus)."],
              ['sound', 'boolean', 'Default true.'],
              ['volume', 'number', '0 to 1.5, on top of the master volume. Default 1.'],
              ['label', 'string', 'Gives it role="img" and a name. Leave it out for decorative icons.'],
              ['tune', 'object', '{ kick, stiffness, damping, pitch, volume }, each 1 by default. See Motion.'],
            ]}
          />
          <p>
            The ref has <code>play()</code>, <code>play({`{ sound: false }`})</code> and <code>stop()</code>. Colour comes from{' '}
            <code>currentColor</code>, so set <code>color</code> on the icon or a parent.
          </p>
        </section>

        <section id="html">
          <h2>HTML</h2>
          <p>A custom element, for any page or framework.</p>
          <Code>{`<script type="module">
  import { defineElement } from '@lazycons/core'
  import * as icons from '@lazycons/icons'
  defineElement(icons)
</script>

<lazy-con name="rocket" variant="glass" size="32"></lazy-con>
<lazy-con name="folderPlus" animate="click" sound="off"></lazy-con>`}</Code>
          <p>
            Attributes: <code>name</code>, <code>variant</code>, <code>size</code>, <code>animate</code>, <code>sound</code> (
            <code>off</code> to mute), <code>volume</code>, <code>label</code>. The element has <code>play()</code> too. Importing every icon
            registers all {COUNT}; to keep a page light, pass only the ones you use: <code>defineElement({`{ rocket, bell }`})</code>.
          </p>
        </section>

        <section id="styles">
          <h2>Styles</h2>
          <p>Every icon comes in five styles that share one drawing, one motion and one sound.</p>
          <div className="doc-styles">
            {VARIANTS.map((v) => (
              <figure key={v.id}>
                <span dangerouslySetInnerHTML={{ __html: toSvg(heart, { variant: v.id, size: 40 }) }} />
                <figcaption>
                  <code>{v.id}</code>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section id="badges">
          <h2>Badges</h2>
          <p>
            Any icon can wear one of {Object.keys(iconModule.BADGES).length} small badges in its corner. The badge pops in just after the icon
            moves, with a higher note of the same sound.
          </p>
          <Code>{`import { folder, withBadge } from '@lazycons/icons'

const folderPlus = withBadge(folder, 'plus')
<Lazycon icon={folderPlus} />`}</Code>
          <div className="doc-badges">
            {Object.keys(iconModule.BADGES).map((k) => (
              <figure key={k}>
                <span dangerouslySetInnerHTML={{ __html: toSvg(iconModule.withBadge(folder, k), { variant: 'outline', size: 28 }) }} />
                <figcaption>{k}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section id="motion">
          <h2>Motion</h2>
          <p>
            Each icon moves on real springs, and its sound is timed to the same motion: a bell rings when it swings out, a lid clicks when it
            lands. Nudge one with <code>tune</code>:
          </p>
          <Code>{`<Lazycon icon={bell} tune={{ kick: 1.4, damping: 0.8, pitch: 1.2 }} />`}</Code>
          <Props
            rows={[
              ['kick', '0.3 – 2', 'How far it moves.'],
              ['stiffness', '0.4 – 2', 'How fast the spring is.'],
              ['damping', '0.4 – 2.5', 'How soon it settles. Lower wobbles more.'],
              ['pitch', '0.5 – 2', 'Higher or lower sound.'],
              ['volume', '0 – 1.5', 'This icon only.'],
            ]}
          />
          <p className="doc-note">Visitors who ask their system for reduced motion get still icons. Sound still plays on click.</p>
        </section>

        <section id="sound">
          <h2>Sound</h2>
          <p>
            Sound is made with Web Audio, placed in a small tiled room and panned in 3D, so it is best on headphones. Browsers start audio
            only after the first tap or key press on the page.
          </p>
          <Code>{`import { setSoundEnabled, setVolume } from '@lazycons/core'

setSoundEnabled(false) // a mute switch for your site
setVolume(0.6)         // master volume, 0 – 1 (starts at 0.4)`}</Code>
          <p>
            To move an icon without a sound, call <code>ref.play({`{ sound: false }`})</code>.
          </p>
        </section>

        <section id="lazy">
          <h2>The lazy part</h2>
          <p>Icons share a mood. Make them sleepier, let them nap, or wake a whole section at once.</p>
          <Code>{`import { setLaziness, setIdle, nap, wake, playWithin } from '@lazycons/core'

setLaziness(0.8)                         // 0 snappy … 1 sleepy: slower springs, lower voices
setIdle({ enabled: true, after: 15000 }) // nap after 15 s of no activity
nap()                                    // or right now; any activity wakes them
playWithin(document.querySelector('#features')) // play every icon inside, one by one, silently`}</Code>
        </section>

        <section id="svg">
          <h2>Plain SVG</h2>
          <p>Need a still icon for an email or a server-rendered page? Get the markup:</p>
          <Code>{`import { toSvg } from '@lazycons/core'
import { rocket } from '@lazycons/icons'

const svg = toSvg(rocket, { size: 24, variant: 'outline', label: 'Launch' })`}</Code>
        </section>

        <section id="size">
          <h2>Bundle size</h2>
          <p>
            Packages are ES modules with no side effects, so your bundler keeps only the icons you import. Measured with a minifying bundler:
          </p>
          <Props
            rows={[
              ['one icon', '≈ 2 KB gzip', 'A hand-drawn icon on its own.'],
              ['core', '≈ 7 KB gzip', 'Motion, sound and the element.'],
              ['an icon + core', '≈ 9 KB gzip', 'A real app with one icon.'],
              ['a badged icon', '≈ 7 KB gzip', 'Badges are drawn the first time they are shown.'],
              ['all ' + COUNT, '≈ 100 KB gzip', 'Only if you import everything (like this site does).'],
            ]}
          />
        </section>

        <section id="license">
          <h2>License</h2>
          <p>MIT. Use them in anything, free, commercial included. Credit is nice, not required.</p>
          <p>
            <Link className="btn-pill dark" to="/icons">
              Browse all {COUNT} icons
            </Link>
          </p>
        </section>
      </article>
    </main>
  )
}
