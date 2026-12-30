import { KeycapButton } from './keycap-button'
import { SwitchboardSelect } from './switchboard-select'
import { SignalBadge } from './signal-badge'
import { StepMeter } from './step-meter'

const options = [
  { value: 'draft', label: 'Draft' },
  { value: 'review', label: 'In review' },
  { value: 'published', label: 'Published' },
]

const ranges = [
  { name: 'radius', label: 'Corner radius', min: 0, max: 30, unit: 'px' },
  { name: 'depth', label: 'Press depth', min: 0, max: 12, unit: 'px' },
]

export const previews = {
  'keycap-button': {
    Component: KeycapButton,
    defaults: { label: 'Launch preview', radius: 6, depth: 4, disabled: false },
    ranges,
    checks: ['disabled'],
    props({ label, color, radius, depth, disabled }) {
      const luminance = [1, 3, 5].reduce((total, index, channel) => {
        const srgb = parseInt(color.slice(index, index + 2), 16) / 255
        const linear = srgb <= .04045 ? srgb / 12.92 : ((srgb + .055) / 1.055) ** 2.4
        return total + linear * [.2126, .7152, .0722][channel]
      }, 0)
      return { children: label, color, textColor: luminance > .179 ? '#000' : '#fff', radius, depth, disabled }
    },
  },
  'switchboard-select': {
    Component: SwitchboardSelect,
    defaults: { label: 'Publication status', selection: 'review', disabled: false },
    options,
    checks: ['disabled'],
    props: ({ label, selection, color, disabled }) => ({ label, options, defaultValue: selection, color, disabled }),
  },
  'signal-badge': {
    Component: SignalBadge,
    defaults: { label: 'Ready to ship', pulsing: true },
    checks: ['pulsing'],
    props: ({ label, color, pulsing }) => ({ label, color, pulsing }),
  },
  'step-meter': {
    Component: StepMeter,
    defaults: { label: 'Build progress', value: 65, segments: 8 },
    ranges: [
      { name: 'value', label: 'Progress', min: 0, max: 100, unit: '%' },
      { name: 'segments', label: 'Segments', min: 1, max: 20, unit: '' },
    ],
    props: ({ label, color, value, segments }) => ({ label, color, value, segments }),
  },
}
