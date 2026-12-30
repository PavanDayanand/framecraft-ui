import { useEffect, useRef, useState } from 'react'

const palettes={
  violet:[[15,11,26],[32,18,67],[72,38,147],[124,74,221],[181,145,255],[239,225,255]],
  mono:[15,48,89,136,193,246].map(tone=>[tone,tone,tone])
};

const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];

function createRenderer(canvas, theme) {
  const ctx = canvas.getContext('2d')
  const {width,height} = canvas
  const pixels = ctx.createImageData(width, height)
  const geometry = Array.from({ length: width }, (_, x) => {
    const u = (x - width * .69) / (width * .34)
    return { u, waveOffset: u * u * 7, gain: Math.max(.26, Math.min(1, 1.25 + u * .8)) }
  })
  function render(t){
    for (let x = 0; x < width; x++) {
      const { u, waveOffset, gain } = geometry[x]
      const horizon = .17 + .1 * Math.sin(u * 4 + t * .38)
      const shimmer = .42 * Math.sin(t * 1.35 - u * 7)
      for (let y = 0; y < height; y++) {
        const v = (y - height * .51) / (height * .55)
        const floor = v - horizon
        const wave = .5 + .5 * Math.sin(floor * 33 - t * 2.2 + waveOffset)
        const crystal = Math.abs(u + .03) * .81 + Math.abs(v + .17)
        const orbit = Math.hypot(u * .85, (v + .03 + u * .21) * 2.65)
        let level = floor > 0 ? .55 + wave * 2.3 + Math.max(0, 1.15 - Math.abs(u)) : .15
        if (crystal < .49) {
          level = (u > -.03 ? 2.1 : 4.05) + .36 * Math.sin((u + v) * 16 - t) + shimmer
          if (crystal > .465) level += .8
        }
        if (Math.abs(orbit - 1.01) < .023 && (crystal > .49 || v > 0)) {
          const glint = (.5 + .5 * Math.cos(Math.atan2(v + .03 + u * .21, u) - t * .85)) ** 8
          level = 3.55 + glint * 1.55
        }
        if ((x * 37 + y * 17) % 347 === 0 && floor < 0 && crystal > .52) level += 2.2
        level *= gain
        const shade=palettes[theme][Math.max(0,Math.min(5,Math.floor(level+bayer[(y%4)*4+x%4]/16)))];
        const i=(y*width+x)*4;
        pixels.data[i] = shade[0]
        pixels.data[i + 1] = shade[1]
        pixels.data[i + 2] = shade[2]
        pixels.data[i + 3] = 255
      }
    }
    ctx.putImageData(pixels,0,0);
  }
  return render
}

export function PixelScene({ theme }) {
  const canvas = useRef(null)
  const phase = useRef(0)
  const [playing, setPlaying] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = event => setPlaying(!event.matches)
    preference.addEventListener('change', sync)
    return () => preference.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    const render = createRenderer(canvas.current, theme)
    let frame
    let previous
    let accumulated = 0
    let visible = false
    const interval = 1000 / 24
    function tick(now) {
      if (previous !== undefined) {
        const elapsed = Math.min(now - previous, 100)
        accumulated += elapsed
        phase.current += elapsed / 1000
      }
      previous = now
      if (accumulated >= interval) {
        accumulated %= interval
        render(phase.current)
      }
      frame = requestAnimationFrame(tick)
    }
    function synchronize() {
      cancelAnimationFrame(frame)
      previous = undefined
      accumulated = 0
      if (playing && visible && !document.hidden) frame = requestAnimationFrame(tick)
    }
    render(phase.current)
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      synchronize()
    })
    observer.observe(canvas.current)
    document.addEventListener('visibilitychange', synchronize)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      document.removeEventListener('visibilitychange', synchronize)
    }
  }, [theme, playing])

  return <figure className="scene">
    <canvas ref={canvas} width={320} height={154} role="img" aria-label="A dithered crystal suspended over a rippling grid" />
    <button type="button" onClick={() => setPlaying(current => !current)}>
      {playing ? 'Pause motion' : 'Play motion'}
    </button>
  </figure>
}
