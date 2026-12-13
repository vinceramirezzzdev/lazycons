let uidCounter = 0

/** A short id, unique per page, used to keep <mask> ids from colliding between icon instances. */
export function nextUid() {
  uidCounter += 1
  return `lz${uidCounter.toString(36)}`
}

const escapeAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** The inner SVG markup of an icon (no <svg> wrapper). */
export function markupOf(icon, { variant = 'solid', uid = nextUid() } = {}) {
  const src = icon.svg[variant] ?? icon.svg.solid
  return src.replaceAll('{uid}', uid)
}

/** A complete, static SVG string. Colour comes from `currentColor`. */
export function toSvg(icon, { size = 24, label = null, variant = 'solid', className = '' } = {}) {
  const a11y = label ? `role="img" aria-label="${escapeAttr(label)}"` : 'aria-hidden="true" focusable="false"'
  const cls = className ? ` class="${escapeAttr(className)}"` : ''
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" ${a11y}${cls}>` +
    `<g class="lz-root">${markupOf(icon, { variant })}</g></svg>`
  )
}
