import { useId } from 'react'
import type { CSSProperties, SelectHTMLAttributes } from 'react'
import './switchboard-select.css'

type Option = { value: string; label: string }
type Props = Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> & {
  label: string
  options: Option[]
  color?: string
  size?: 'small' | 'medium' | 'large'
  radius?: number
  motion?: boolean
}

export function SwitchboardSelect({
  label, options, color = '#8555f4', className = '', style, id, size = 'medium',
  radius = 8, motion = true, ...props
}: Props) {
  const autoId = useId()
  const inputId = id ?? autoId
  return <div className={`fc-switchboard ${className}`} data-size={size} data-motion={motion}
    style={{ ...style, '--fc-select-color': color, '--fc-select-radius': `${radius}px` } as CSSProperties}>
    <label htmlFor={inputId}>{label}</label>
    <div className="fc-switchboard-field">
      <select {...props} id={inputId}>
        {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      <span className="fc-switchboard-chevron" aria-hidden="true" />
    </div>
  </div>
}
