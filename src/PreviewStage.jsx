import { useEffect, useRef, useState } from 'react'

const sizes = [['desktop', 'Desktop', 1440], ['tablet', 'Tablet', 768], ['mobile', 'Mobile', 390]]

export function PreviewStage({ render, example, editCount, paused, onPause, onReplay, onReset, version }) {
  const stage = useRef(null)
  const dialog = useRef(null)
  const [visible, setVisible] = useState(true)
  const [full, setFull] = useState(false)
  const [viewport, setViewport] = useState('desktop')
  const [context, setContext] = useState('isolated')
  const lastEdit = useRef(editCount)
  const [showMini, setShowMini] = useState(false)
  const [width, setWidth] = useState(0)
  const deviceWidth = sizes.find(([key]) => key === viewport)[2]

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    const resize = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)))
    observer.observe(stage.current)
    resize.observe(stage.current)
    return () => { observer.disconnect(); resize.disconnect() }
  }, [])

  useEffect(() => {
    const edited = lastEdit.current !== editCount
    lastEdit.current = editCount
    if (visible) setShowMini(false)
    else if (edited) setShowMini(true)
  }, [editCount, visible])

  const mini = !visible && !full && showMini
  function openFull() {
    dialog.current.showModal()
    setFull(true)
  }

  function backToDemo() {
    stage.current.scrollIntoView({ block: 'center' })
    stage.current.focus({ preventScroll: true })
    setShowMini(false)
  }

  function viewportFrame(mode) {
    return <div className="device-frame" style={{ '--device-width': `${deviceWidth}px` }}>
      <div className="preview-content" key={version}>{context === 'isolated' ? render(mode) :
        <div className="preview-example"><div><strong>{example[0]}</strong><p>{example[1]}</p></div>
          <div className="preview-example-component">{render(mode)}</div>
        </div>}</div>
    </div>
  }

  return <>
    <div className="preview-toolbar">
      <div className="preview-devices" role="group" aria-label="Preview size">
        {sizes.map(([key, label, pixels]) => <button type="button" className="tool-button" key={key}
          aria-pressed={viewport === key} title={`${label} · ${pixels}px`}
          onClick={() => setViewport(key)}>{label}</button>)}
      </div>
      <label className="preview-context"><span>Example</span>
        <select value={context} onChange={event => setContext(event.target.value)}>
          <option value="isolated">Standalone</option><option value="context">In context</option>
        </select>
      </label>
      <div className="preview-actions" role="group" aria-label="Playback and settings">
        <button type="button" className="tool-button" onClick={onPause}>{paused ? 'Resume' : 'Pause'}</button>
        <button type="button" className="tool-button" onClick={onReplay}>↻ Replay</button>
        <button type="button" className="tool-button" onClick={onReset}>Reset controls</button>
        <button type="button" className="tool-button" onClick={openFull}>Expand</button>
      </div>
    </div>
    <div className="preview-stage" ref={stage} tabIndex={-1} aria-label="Main preview">
      <div className="preview-resolution">{Math.min(width || deviceWidth, deviceWidth)} px preview</div>
      <div className="preview-gallery" data-motion-paused={paused || !visible || full}>
        {viewportFrame('main')}
      </div>
    </div>
    {mini && <aside className="mini-preview" aria-label="Live mini preview">
      <div className="mini-toolbar">
        <strong>Live preview</strong>
        <button type="button" className="tool-button" onClick={onReplay}>Replay</button>
        <button type="button" className="tool-button" onClick={backToDemo}>Back to demo</button>
        <button type="button" className="tool-button" aria-label="Dismiss mini preview" onClick={() => setShowMini(false)}>×</button>
      </div>
      <div className="mini-stage" inert aria-hidden="true" data-motion-paused={paused}>
        <div className="preview-content" key={version}>{render('mini')}</div>
      </div>
    </aside>}
    <dialog className="expanded-preview" ref={dialog} aria-label="Expanded component preview" onClose={() => setFull(false)}>
      <div className="mini-toolbar">
        <strong>Expanded preview</strong>
        <button type="button" className="tool-button" onClick={onPause}>{paused ? 'Resume' : 'Pause'}</button>
        <button type="button" className="tool-button" onClick={onReplay}>Replay</button>
        <button type="button" className="tool-button" onClick={() => dialog.current.close()}>Close</button>
      </div>
      {full && <div className="preview-gallery" data-motion-paused={paused}>{viewportFrame('full')}</div>}
    </dialog>
  </>
}
