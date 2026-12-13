# Lazycons (proof of concept)

Icons for the lazy: 10,568 SVG icons (427 designs, plus 10,141 badged versions) with spring motion and sound synthesized in the browser,
plus a shared "lazy" personality (a laziness dial, and naps when the page is idle).

## Run it

```
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173). Click once anywhere on the page
to let the browser play sound.

## Layout

| Folder | What it is |
|---|---|
| `packages/core` | Zero-dependency runtime: spring solver, Web Audio synth, triggers, nap/wake, `<lazy-con>` element |
| `packages/icons` | 12 hand-built icons (one file each) and 100 factory-built ones in `set-a.js` … `set-e.js`: SVG, moving parts with pivots, motion recipe, sound recipe |
| `packages/react` | `<Lazycon>` React wrapper |
| `apps/web` | The gallery and playground (Vite + React) |

## Styles

Every icon comes in five styles: `solid`, `outline`, `duotone`, `glass` and `pillow` (soft, puffy, lit from the
top-left). `glass` is clear frosted glass with a few small glossy black "ink" accents (a tick, typing dots, a keyhole): nothing decorative behind the glass, never large flat black, never all grey. The glass shows a blurred copy of what is behind it,
has a lit rim and a glint, and a streak of light sweeps across it when the icon plays (the `shine` part). Pick one with `variant` (`<Lazycon variant="glass" />`, `<lazy-con variant="glass">`,
`toSvg(icon, { variant })`). All styles of an icon share the same `data-part` names and pivots, so one motion
and sound recipe drives every style. Drawing helpers live in `packages/icons/src/_kit.js`.

## Making a new icon: the factory

`packages/icons/src/_make.js` builds all five styles from one description: layers of `shape` (filled silhouette), `line` (outline-style silhouette), `marks` (detail strokes cut out of solid), `dots` (small filled details), `lines` (strokes in every style) and `accent` (a small solid piece, glossy ink on glass). Each layer can be its own `part`; `root` wraps them all. Motion presets `M.pop`, `M.swing`, `M.hop` … and hit shorthands `H.ends`, `H.land` keep recipes short. See `set-a.js` (rocket, cloud, sun …) for examples.

## Badges

`withBadge(base, key)` (`packages/icons/src/_badge.js`) makes a new icon from any icon plus a small round badge in its bottom-right corner: 24 kinds: `plus`, `minus`, `check`, `x`, `up`, `down`, `clock`, `alert`, `question`, `search`, `heart`, `star`, `bolt`, `play`, `pause`, `refresh`, `lock`, `info`, `ban`, `user`, `edit`, `share`, `dot`, `flag`. A badge symbol is a stroke (`d`), a fill (`f`) or both. A ring is cut out of the base, the badge pops in after the base moves, with a higher hit of the same sound. `badged` (in `all`) holds every base with every badge (`folderPlus`, `bellCheck`, …); they have no named export, so import the base and call `withBadge`. `<lazy-con name="folderPlus">` works once `defineElement(icons)` has registered `all`.

## Playing and sound

- `ref.play()` plays an icon with its sound; `ref.play({ sound: false })` moves it silently (the site's wandering pointer uses this).
- `playWithin(element)` from `@lazycons/core` plays every icon inside an element one after another, silently by default: the site uses it to wake sections as they scroll in.
- The master volume starts at 0.4 (quiet on purpose); change it with `setVolume(0..1)`.

## The site

Two pages, no router library: `/` (the landing) and `/icons` (every icon, with search, category chips, style, size, ink, a badges toggle and a detail drawer). The `/icons` filters live in the URL (`?s=pillow&c=food&q=cup&b=0`) so a view can be shared. Hosts must serve `index.html` for `/icons` (Cloudflare Pages does this for single-page apps without a 404.html).

## How an icon is defined

```js
{
  id: 'bell',
  svg: { solid: '<g data-part="body">…</g><g data-part="clapper">…</g>', outline: '…', duotone: '…', glass: '…', pillow: '…' },
  parts: { body: { pivot: [12, 3.3] }, clapper: { pivot: [12, 3.3] } },
  motion: [
    // kick = initial push (amplitude units), from = start offset from rest
    { part: 'body', prop: 'rotate', kick: 22, stiffness: 150, damping: 6.5, hit: { at: 'extremes', max: 2, floor: 0.3 } },
    { part: 'clapper', prop: 'rotate', kick: 28, stiffness: 150, damping: 6, delay: 0.05 },
  ],
  sound: { material: 'metal', pitch: 1480 },
}
```

- `prop`: `rotate`, `x`, `y`, `scale`, `scaleX`, `scaleY`, `opacity`, `dash` (stroke draw-in).
- `follow: { of, minus }`: copy another part's motion, minus a parent's (e.g. the glass bell's blurred clapper
  reflection lives inside the swinging body but must track the clapper). `steady: true`: ignore the Kick tuner.
- A channel whose part a style doesn't draw is simply skipped, so style-only parts (`shine`, `ghost`) are safe.
- `hit`: where sounds come from in the motion: `'start'`, or `'extremes'` (every turn-around of the spring). With `{ at: 'extremes', max, floor }`, `max` caps how many turn-arounds ring and `floor` makes each of them ring at least that loud, so the count stays fixed however damped the motion is. `'cross'` rings when the part lands back at rest (a lid shutting, a shackle clicking home), louder the faster it lands.
  Stereo pan follows the part's position and direction of travel.
- Materials: `metal`, `shutter` (spatial mechanical shutter), `wood`, `bubble`, `pop`, `air` (a whoosh that travels left to right), `tin`, `latch`, `drop`, `ratchet`, `chime`, `rocket` (lift-off), `click`, `blip`, `pluck`, `drip`, `zap` (spark), `paper`, `thud` (see `packages/core/src/sound.js`).
- Every sound plays in the same room: a roomy tiled bathroom (a synthesized impulse with fast tile reflections, a flutter between parallel walls and a ~1.6 s tail that darkens as it fades). `createRoom` in `sound.js` builds it; `ROOM_WET` sets how much of it you hear and `ROOM_SIZE` how big it is.
- Each hit is placed in 3D with the browser's HRTF panner (best on headphones), with an EQ that undoes the panner's colouring so the sound keeps its tone. The output has no compressor (its make-up gain made everything sound pressed); a soft clip above 0.6 is the only safety.
- Knockout details that move (the tick, the chat dots) live inside a `<mask>`; use `{uid}` in mask ids.

## Releasing and security

- Security reports: see [SECURITY.md](SECURITY.md).
- The site's security headers (CSP, no framing, nosniff, HSTS…) and asset caching live in `apps/web/public/_headers`, which Cloudflare Pages applies.
- To publish: turn on 2FA for the npm and GitHub accounts, create the `@lazycons` org on npm, add an npm automation token as the `NPM_TOKEN` repository secret, then push a tag such as `v0.1.0`. `.github/workflows/publish.yml` builds, audits and publishes all three packages with provenance.
- Dependabot (`.github/dependabot.yml`) checks the build tools and actions weekly.
