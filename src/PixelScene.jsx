import { useEffect, useRef, useState } from 'react'

const palettes={
  violet:[[15,11,26],[32,18,67],[72,38,147],[124,74,221],[181,145,255],[239,225,255]],
  mono:[15,48,89,136,193,246].map(tone=>[tone,tone,tone])
};

const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];

function createRenderer(canvas, theme) {
  const ctx = canvas.getContext('2d')
  const {width,height} = canvas
  const pixels = ctx.createImageData(width,height)
  function render(t){
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const u = (x - width * .69) / (width * .34)
      const v = (y - height * .51) / (height * .55)
      const floor = v - .17 - .10 * Math.sin(u * 4 + t * .38)
      const wave = .5 + .5 * Math.sin(floor * 33 - t * 2.2 + u * u * 7)
      const crystal = Math.abs(u + .03) * .81 + Math.abs(v + .17)
      const orbit = Math.hypot(u * .85, (v + .03 + u * .21) * 2.65)
      let level = floor > 0 ? .55 + wave * 2.3 + Math.max(0, 1.15 - Math.abs(u)) : .15
      if (crystal < .49) {
        level = (u > -.03 ? 2.1 : 4.05) + .62 * Math.sin((u + v) * 16 - t)
        if (crystal > .465) level += .8
      }
      if (Math.abs(orbit - 1.01) < .023 && (crystal > .49 || v > 0)) level = 4.35 + .55 * Math.sin(u * 4 - t)
      if ((x * 37 + y * 17) % 347 === 0 && floor < 0 && crystal > .52) level += 2.2
      level *= Math.max(.26, Math.min(1, 1.25 + u * .8))
      const shade=palettes[theme][Math.max(0,Math.min(5,Math.floor(level+bayer[(y%4)*4+x%4]/16)))];
      const i=(y*width+x)*4;
      pixels.data.set(shade,i);pixels.data[i+3]=255;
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
    let last
    let visible = false
    function tick(now) {
      if (last === undefined || now - last >= 1000 / 24) {
        if (last !== undefined) phase.current += Math.min(now - last, 100) / 1000
        last = now
        render(phase.current)
      }
      frame = requestAnimationFrame(tick)
    }
    function synchronize() {
      cancelAnimationFrame(frame)
      last = undefined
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
