import { createElement, forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import { mount } from '@lazycons/core'

/**
 * <Lazycon icon={bell} variant="outline" size={24} animate="hover" sound volume={1} label="Notifications" tune={{ kick: 1.2 }} />
 * variant: 'solid' | 'outline' | 'duotone' | 'glass' | 'pillow'. The ref exposes play() (or play({ sound: false })) and stop().
 */
export const Lazycon = forwardRef(function Lazycon(
  { icon, variant = 'solid', size = 24, animate = 'hover', sound = true, volume = 1, label, tune, className, style, ...rest },
  ref,
) {
  const hostRef = useRef(null)
  const ctlRef = useRef(null)
  const tuneRef = useRef(tune)
  tuneRef.current = tune

  useEffect(() => {
    const ctl = mount(hostRef.current, icon, { variant, size, animate, sound, volume, label, tune: tuneRef.current })
    ctlRef.current = ctl
    return () => {
      ctl.destroy()
      ctlRef.current = null
    }
  }, [icon, variant, size, animate, sound, volume, label])

  useEffect(() => {
    ctlRef.current?.setTune(tune)
  }, [tune])

  useImperativeHandle(
    ref,
    () => ({
      play: (opts) => ctlRef.current?.play(opts),
      stop: () => ctlRef.current?.stop(),
    }),
    [],
  )

  return createElement('span', {
    ...rest,
    ref: hostRef,
    className: className ? `lazycon ${className}` : 'lazycon',
    style: { width: size, height: size, ...style },
  })
})
