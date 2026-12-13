import { mount } from './mount.js'

const registry = new Map()

/**
 * Accepts an array of icons or a module namespace (`import * as icons`). Arrays inside a namespace
 * (like `all`) are registered too, so generated icons without their own export are found by name.
 */
export function registerIcons(icons) {
  const list = Array.isArray(icons) ? icons : Object.values(icons || {}).flatMap((v) => (Array.isArray(v) ? v : [v]))
  for (const icon of list) if (icon && icon.id && icon.svg) registry.set(icon.id, icon)
}

/** Defines <lazy-con name="bell" variant="outline" size="24" animate="hover" sound="off" label="…">. */
export function defineElement(icons, tag = 'lazy-con') {
  if (icons) registerIcons(icons)
  if (typeof customElements === 'undefined' || customElements.get(tag)) return

  customElements.define(
    tag,
    class LazyconElement extends HTMLElement {
      static observedAttributes = ['name', 'variant', 'size', 'animate', 'sound', 'volume', 'label']

      connectedCallback() {
        this.render()
      }
      disconnectedCallback() {
        this.ctl?.destroy()
        this.ctl = null
      }
      attributeChangedCallback() {
        if (this.isConnected) this.render()
      }
      render() {
        this.ctl?.destroy()
        this.ctl = null
        const icon = registry.get(this.getAttribute('name'))
        if (!icon) return
        const sound = this.getAttribute('sound')
        this.ctl = mount(this, icon, {
          variant: this.getAttribute('variant') || 'solid',
          size: Number(this.getAttribute('size') || 24),
          animate: this.getAttribute('animate') || 'hover',
          sound: sound !== 'off' && sound !== 'false',
          volume: Number(this.getAttribute('volume') ?? 1),
          label: this.getAttribute('label'),
        })
      }
      play(opts) {
        this.ctl?.play(opts)
      }
    },
  )
}
