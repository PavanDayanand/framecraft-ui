import type { CSSProperties } from 'react'
import './signal-badge.css'

type Props = {
  label: string
  color?: string
  pulsing?: boolean
  pulseStyle?: 'ripple' | 'breathe'
  period?: number
  dotSize?: number
  tone?: 'tinted' | 'outline'
}

export function SignalBadge({
  label, color = '#8555f4', pulsing = false, pulseStyle = 'ripple',
  period = 1800, dotSize = 9, tone = 'tinted',
}: Props) {
  return <span className="fc-signal" data-tone={tone} style={{
    '--fc-signal-color': color, '--fc-signal-period': `${period}ms`, '--fc-signal-size': `${dotSize}px`,
  } as CSSProperties}>
    <span aria-hidden="true" className="fc-signal-dot" data-pulse={pulsing ? pulseStyle : undefined} />{label}
  </span>
}
