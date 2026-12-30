function RangeControl({ control, value, set }) {
  const { name, label, min, max, unit = '', step = 1 } = control
  return <div className="range-control">
    <label>{label}<input type="range" min={min} max={max} step={step} value={value} onChange={event => set(name, event.currentTarget.valueAsNumber)} /></label>
    <label className="numeric-control"><span className="sr-only">{label} exact value</span>
      <input type="number" min={min} max={max} step={step} key={value} defaultValue={value}
        onBlur={event => {
          const number = event.currentTarget.valueAsNumber
          if (Number.isFinite(number)) set(name, Math.max(min, Math.min(max, number)))
          event.currentTarget.value = Number.isFinite(number) ? Math.max(min, Math.min(max, number)) : value
        }}
        onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur() }}
      />
    </label>
    {unit && <span className="control-unit">{unit}</span>}
  </div>
}

export function WorkbenchControls({ preview, values, update, set, applyPreset }) {
  return <section className="workbench-controls" aria-labelledby="control-title">
    <div className="control-heading">
      <div><h3 id="control-title">Controls</h3><p>Fine-tune the preview or start with a preset.</p></div>
      <div className="preset-list" role="group" aria-label="Presets">
        {Object.entries(preview.presets).map(([name, preset]) =>
          <button type="button" className="tool-button" key={name} onClick={() => applyPreset(preset)}>{name}</button>)}
      </div>
    </div>
    {preview.groups.map(({ title, controls }) => <fieldset className="control-group" key={title}>
      <legend>{title}</legend>
      <div className="control-grid">{controls.map(control => {
        const { name, label, type, options } = control
        const value = values[name]
        if (type === 'range') return <RangeControl key={name} control={control} value={value} set={set} />
        if (type === 'check') return <label className="control-field control-check" key={name}>
          <span>{label}</span><input type="checkbox" checked={value} onChange={event => set(name, event.target.checked)} />
        </label>
        if (type === 'select') return <label className="control-field" key={name}>{label}
          <select value={value} onChange={update(name)}>{options.map(option =>
            <option key={option.value} value={option.value}>{option.label}</option>)}</select>
        </label>
        return <label className="control-field" key={name}>{label}
          <input type={type} value={value} maxLength={type === 'text' ? 48 : undefined} onChange={update(name)} />
        </label>
      })}</div>
    </fieldset>)}
  </section>
}
