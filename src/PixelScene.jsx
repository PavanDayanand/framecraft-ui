import { useEffect, useRef, useState } from 'react'

const palettes={
  violet:[[15,11,26],[32,18,67],[72,38,147],[124,74,221],[181,145,255],[239,225,255]],
  mono:[15,48,89,136,193,246].map(tone=>[tone,tone,tone])
};

const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');

function createRenderer(canvas, theme) {
  const ctx = canvas.getContext('2d')
  const {width,height} = canvas
  const pixels = ctx.createImageData(width,height)
  function render(t){
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const u=(x-79)/72,v=(y-57)/54;
      const ridge=Math.sin(u*3.8+t)*.19+Math.cos(u*7-t*.7)*.05;
      const plane=v-ridge;
      const wave=Math.sin(19*plane+4*u*u-t*3)*.48+.52;
      const moon=Math.hypot(u+.28-Math.sin(t*.5)*.1,(v+.27)*.97);
      const ring=Math.abs(Math.hypot(u-.21,v+.12)-.69);
      let level=plane>.02? .7+wave*(2.3+(1-Math.min(1,Math.abs(u)))*1.2): .2;
      if(moon<.28)level=4.5+Math.sin(v*25+t)*.5;
      if(ring<.017)level+=2.6;
      if((x*37+y*17)%233===0)level+=1.7;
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
    <canvas ref={canvas} width={160} height={118} role="img" aria-label="Dithered terrain and orbiting light" />
    <button type="button" onClick={() => setPlaying(current => !current)}>
      {playing ? 'Pause motion' : 'Play motion'}
    </button>
  </figure>
}
