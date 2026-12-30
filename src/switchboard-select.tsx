import type { CSSProperties, SelectHTMLAttributes } from 'react'
import './switchboard-select.css'

type Option = { value: string; label: string }
type Props = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string
  options: Option[]
  color?: string
}

export function SwitchboardSelect({ label, options, color = '#8555f4', className = '', style, ...props }: Props) {
  return <label className={`fc-switchboard ${className}`}>
    <span>{label}</span>
    <select {...props} style={{ ...style, '--fc-select-color': color } as CSSProperties}>
      {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
  </label>
}
