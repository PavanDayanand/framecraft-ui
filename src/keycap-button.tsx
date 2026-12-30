import type { ButtonHTMLAttributes, CSSProperties } from 'react'
import './keycap-button.css'

type KeycapButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  color?: string
  radius?: number
  depth?: number
  textColor?: string
}

export function KeycapButton({
  children, color = '#8555f4', radius = 6, depth = 4,
  textColor = '#fff', style, className = '', type = 'button', ...props
}: KeycapButtonProps) {
  return <button {...props} type={type} className={`fc-keycap ${className}`} style={{
    '--fc-color': color,
    '--fc-text': textColor,
    '--fc-radius': `${radius}px`,
    '--fc-depth': `${depth}px`,
    ...style,
  } as CSSProperties}>{children}</button>
}
