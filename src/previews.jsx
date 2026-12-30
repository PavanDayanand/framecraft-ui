import { KeycapButton } from './keycap-button'
import { SwitchboardSelect } from './switchboard-select'
import { SignalBadge } from './signal-badge'
import { StepMeter } from './step-meter'

const options = [
  { value: 'draft', label: 'Draft' },
  { value: 'review', label: 'In review' },
  { value: 'published', label: 'Published' },
]
const field = (name, label, type) => ({ name, label, type })
const range = (name, label, min, max, unit, step) => ({ name, label, type: 'range', min, max, unit, step })
const choice = (name, label, options) => ({
  name, label, type: 'select',
  options: options.map(option => typeof option === 'string' ? { value: option.toLowerCase(), label: option } : option),
})
const group = (title, ...controls) => ({ title, controls })
const label = field('label', 'Label', 'text')
const color = field('color', 'Color', 'color')
const disabled = field('disabled', 'Disabled', 'check')

export const previews = {
  'keycap-button': {
    example: ['Publish changes', 'Make this revision visible to your team.'],
    Component: KeycapButton,
    defaults: { label: 'Launch preview', radius: 8, depth: 5, disabled: false, material: 'satin', lift: 2, duration: 180, size: 'medium' },
    presets: {
      'Arcade': { radius: 3, depth: 8, material: 'solid', lift: 3, duration: 120, size: 'large' },
      'Soft touch': { radius: 18, depth: 3, material: 'satin', lift: 1, duration: 240 },
      'Low profile': { radius: 7, depth: 2, material: 'outline', lift: 0, duration: 140, size: 'small' },
    },
    groups: [
      group('Button', label, choice('size', 'Size', ['Small', 'Medium', 'Large']), disabled),
      group('Material', color, choice('material', 'Finish', ['Solid', 'Satin', 'Outline']), range('radius', 'Corner radius', 0, 30, 'px')),
      group('Motion', range('depth', 'Press depth', 0, 12, 'px'), range('lift', 'Hover lift', 0, 6, 'px'), range('duration', 'Response time', 0, 500, 'ms', 10)),
    ],
    props({ label, color, radius, depth, disabled, material, lift, duration, size }) {
      const luminance = [1, 3, 5].reduce((total, index, channel) => {
        const srgb = parseInt(color.slice(index, index + 2), 16) / 255
        const linear = srgb <= .04045 ? srgb / 12.92 : ((srgb + .055) / 1.055) ** 2.4
        return total + linear * [.2126, .7152, .0722][channel]
      }, 0)
      return { children: label, color, textColor: luminance > .179 ? '#000' : '#fff', radius, depth, disabled, material, lift, duration, size }
    },
  },
  'switchboard-select': {
    example: ['Publishing settings', 'Set how this draft appears in the catalog.'],
    Component: SwitchboardSelect,
    defaults: { label: 'Publication status', selection: 'review', disabled: false, size: 'medium', radius: 8, motion: true },
    options,
    presets: {
      Compact: { size: 'small', radius: 4 },
      Editorial: { size: 'large', radius: 12, selection: 'published' },
      Static: { motion: false },
    },
    groups: [
      group('Dropdown', label, choice('selection', 'Selected option', options), disabled),
      group('Appearance', color, choice('size', 'Size', ['Small', 'Medium', 'Large']), range('radius', 'Corner radius', 0, 24, 'px')),
      group('Motion', field('motion', 'Focus transition', 'check')),
    ],
    props: ({ label, selection, color, disabled, size, radius, motion }) =>
      ({ label, options, defaultValue: selection, color, disabled, size, radius, motion }),
  },
  'signal-badge': {
    example: ['Release status', 'Track the current build at a glance.'],
    Component: SignalBadge,
    defaults: { label: 'Ready to ship', pulsing: true, pulseStyle: 'ripple', period: 1800, dotSize: 8, tone: 'tinted' },
    presets: {
      Beacon: { pulsing: true, pulseStyle: 'ripple', period: 1800, dotSize: 9, tone: 'tinted' },
      Breathing: { pulsing: true, pulseStyle: 'breathe', period: 2200, tone: 'outline' },
      Quiet: { pulsing: false, tone: 'outline', dotSize: 6 },
    },
    groups: [
      group('Appearance', label, color, choice('tone', 'Treatment', ['Tinted', 'Outline']), range('dotSize', 'Signal size', 4, 18, 'px')),
      group('Motion', field('pulsing', 'Pulse animation', 'check'), choice('pulseStyle', 'Pulse pattern', ['Ripple', 'Breathe']),
        range('period', 'Pulse period', 500, 4000, 'ms', 100)),
    ],
    props: ({ label, color, pulsing, pulseStyle, period, dotSize, tone }) =>
      ({ label, color, pulsing, pulseStyle, period, dotSize, tone }),
  },
  'step-meter': {
    example: ['Build pipeline', 'Compile and package your latest changes.'],
    Component: StepMeter,
    defaults: { label: 'Build progress', value: 65, segments: 8, gap: 4, height: 12, duration: 480, stagger: 20 },
    presets: {
      Timeline: { segments: 12, gap: 3, height: 8, duration: 600, stagger: 28 },
      Chunky: { segments: 6, gap: 5, height: 16, duration: 350, stagger: 16 },
      Minimal: { segments: 1, gap: 0, height: 4, stagger: 0 },
    },
    groups: [
      group('Progress', label, range('value', 'Progress', 0, 100, '%'), range('segments', 'Segments', 1, 20)),
      group('Track', color, range('gap', 'Gap', 0, 12, 'px'), range('height', 'Height', 4, 24, 'px')),
      group('Motion', range('duration', 'Fill duration', 0, 1200, 'ms', 20), range('stagger', 'Segment delay', 0, 100, 'ms', 5)),
    ],
    props: ({ label, color, value, segments, gap, height, duration, stagger }) =>
      ({ label, color, value, segments, gap, height, duration, stagger }),
  },
}
