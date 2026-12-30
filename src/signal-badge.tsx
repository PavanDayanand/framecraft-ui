import type { CSSProperties } from 'react'
import './signal-badge.css'

type Props = { label: string; color?: string; pulsing?: boolean }

export function SignalBadge({ label, color = '#8555f4', pulsing = false }: Props) {
  return <span className="fc-signal" style={{ '--fc-signal-color': color } as CSSProperties}>
    <span aria-hidden="true" className="fc-signal-dot" data-pulsing={pulsing} />{label}
  </span>
}
