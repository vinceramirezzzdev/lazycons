const CSS = `
.lazycon{display:inline-flex;flex:none;line-height:0;vertical-align:middle}
.lazycon>svg{display:block;overflow:visible;transition:opacity .8s ease}
.lazycon .lz-root,.lazycon [data-part]{transform-box:view-box}
.lazycon>svg.lz-dozing{opacity:.6}
.lazycon>svg.lz-dozing .lz-root{animation:lz-breathe 3.8s ease-in-out infinite}
@keyframes lz-breathe{
  0%,100%{transform:rotate(-5deg) scale(.95,.92)}
  50%{transform:rotate(-5deg) scale(.97,.985)}
}
@media (prefers-reduced-motion:reduce){.lazycon>svg.lz-dozing .lz-root{animation:none}}
`

let injected = false

export function injectStyles() {
  if (injected || typeof document === 'undefined') return
  injected = true
  const style = document.createElement('style')
  style.setAttribute('data-lazycons', '')
  style.textContent = CSS
  document.head.appendChild(style)
}
