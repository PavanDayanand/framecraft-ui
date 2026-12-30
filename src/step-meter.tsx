import type { CSSProperties } from 'react'
import './step-meter.css'

type Props = {
  label: string
  value: number
  segments?: number
  color?: string
  gap?: number
  height?: number
  duration?: number
  stagger?: number
}

export function StepMeter({
  label, value, segments = 8, color = '#8555f4', gap = 4,
  height = 12, duration = 480, stagger = 20,
}: Props) {
  const total = Number.isFinite(segments) ? Math.min(20, Math.max(1, Math.round(segments))) : 8
  const percent = Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0
  return <div className="fc-steps" style={{
    '--fc-steps-color': color, '--fc-steps-gap': `${gap}px`, '--fc-steps-height': `${height}px`,
    '--fc-steps-duration': `${duration}ms`,
  } as CSSProperties}>
    <span className="fc-steps-label">{label}<span>{percent}%</span></span>
    <div className="fc-steps-track" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
      {Array.from({ length: total }, (_, index) => {
        const fill = Math.min(1, Math.max(0, percent * total / 100 - index))
        return <span key={index} aria-hidden="true" style={{
          '--fc-step-fill': fill, '--fc-step-delay': `${index * stagger}ms`,
        } as CSSProperties} />
      })}
    </div>
  </div>
}
