export const catalog = [
  { slug: 'keycap-button', name: 'Keycap Button', symbol: '▣', category: 'Actions',
    description: 'A tactile button with adjustable color, corners, and press depth.',
    props: [['color', 'string', 'Button surface color'], ['textColor', 'string', 'Label color'], ['radius', 'number', 'Corner radius in pixels'], ['depth', 'number', 'Press depth in pixels'], ['disabled', 'boolean', 'Disables the button']] },
  { slug: 'switchboard-select', name: 'Switchboard Select', symbol: '⌄', category: 'Inputs',
    description: 'A labeled dropdown with native keyboard and mobile picker behavior.',
    props: [['label', 'string', 'Visible accessible label'], ['options', 'Option[]', 'Array of value and label pairs'], ['defaultValue', 'string', 'Initially selected value'], ['color', 'string', 'Control border and focus color'], ['disabled', 'boolean', 'Disables the dropdown']] },
  { slug: 'signal-badge', name: 'Signal Badge', symbol: '◉', category: 'Feedback',
    description: 'A compact status badge with a configurable signal dot.',
    props: [['label', 'string', 'Visible status text'], ['color', 'string', 'Accent color'], ['pulsing', 'boolean', 'Animates the signal dot']] },
  { slug: 'step-meter', name: 'Step Meter', symbol: '▥', category: 'Data display',
    description: 'A segmented progress indicator with an accessible value.',
    props: [['label', 'string', 'Visible and accessible meter label'], ['value', 'number', 'Percent complete, from 0 to 100'], ['segments', 'number', 'Segment count, from 1 to 20'], ['color', 'string', 'Filled segment color']] },
]
