import type { ButtonHTMLAttributes, CSSProperties } from 'react'
import './keycap-button.css'

type KeycapButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  color?: string
  radius?: number
  depth?: number
  textColor?: string
  material?: 'solid' | 'satin' | 'outline'
  size?: 'small' | 'medium' | 'large'
  lift?: number
  duration?: number
}

export function KeycapButton({
  children, color = '#8555f4', radius = 6, depth = 4,
  textColor = '#fff', material = 'satin', size = 'medium', lift = 2,
  duration = 180, style, className = '', type = 'button', ...props
}: KeycapButtonProps) {
  return <button {...props} type={type} data-material={material} data-size={size}
    className={`fc-keycap ${className}`} style={{
      '--fc-color': color,
      '--fc-text': textColor,
      '--fc-radius': `${radius}px`,
      '--fc-depth': `${depth}px`,
      '--fc-lift': `${lift}px`,
      '--fc-duration': `${duration}ms`,
      ...style,
    } as CSSProperties}>{children}</button>
}
