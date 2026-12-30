import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { PixelScene } from './PixelScene'
import { KeycapButton } from './keycap-button'
import './site.css'

const themeKey = 'framecraft-theme'
const componentPath = '/components/keycap-button'
const themes = [['violet', 'Violet'], ['mono', 'Black & white']]

function getTheme() {
  try { return localStorage.getItem(themeKey) === 'mono' ? 'mono' : 'violet' }
  catch { return 'violet' }
}

function Workbench({ theme }) {
  const defaultColor = theme === 'mono' ? '#171717' : '#8555f4'
  const [settings, setSettings] = useState({})
  const [language, setLanguage] = useState('ts')
  const [styling, setStyling] = useState('css')
  const [tab, setTab] = useState('Usage')
  const [status, setStatus] = useState('')
  const [source, setSource] = useState(null)
  const [fileIndex, setFileIndex] = useState(0)
  const [sourceError, setSourceError] = useState('')
  const { label, color, radius, depth, disabled } = {
    label: 'Launch preview', color: defaultColor, radius: 6, depth: 4, disabled: false, ...settings,
  }
  const brightness = [1, 3, 5].reduce((total, index, channel) =>
    total + parseInt(color.slice(index, index + 2), 16) * [0.2126, 0.7152, 0.0722][channel], 0)
  const textColor = brightness > 140 ? '#141414' : '#fff'
  const entry = `keycap-button-${language}-${styling}`
  const install = `npx shadcn@latest add ${location.origin}/r/${entry}.json`
  const usage = `import { KeycapButton } from "@/components/ui/keycap-button"\n\n<KeycapButton color=${JSON.stringify(color)} textColor=${JSON.stringify(textColor)} radius={${radius}} depth={${depth}}${disabled ? ' disabled' : ''}>\n  {${JSON.stringify(label || 'Button')}}\n</KeycapButton>`
  const prompt = `Add Framecraft UI’s Keycap Button to my existing React project. Run:\n\n${install}\n\n${styling === 'tailwind' ? 'Use the project’s Tailwind CSS v4 setup.\n\n' : ''}Use the configured component below and adapt its import path to the installed location.\n\n${usage}`
  useEffect(() => {
    if (tab !== 'Source') return
    const controller = new AbortController()
    fetch(`/r/${entry}.json`, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('The registry entry could not be loaded.')
        return response.json()
      })
      .then(item => setSource({ entry, files: item.files }))
      .catch(error => {
        if (!controller.signal.aborted) setSourceError(error.message)
      })
    return () => controller.abort()
  }, [entry, tab])

  function set(key, value) {
    setStatus('')
    setSettings(previous => ({ ...previous, [key]: value }))
  }
  function selectVariant(update, value) {
    setSourceError('')
    setFileIndex(0)
    setStatus('')
    update(value)
  }
  const files = source?.entry === entry ? source.files : []
  const displayed = { Usage: usage, Source: files[fileIndex]?.content ?? '', Install: install, Prompt: prompt }[tab]
  async function copy() {
    try {
      await navigator.clipboard.writeText(displayed)
      setStatus('Copied to clipboard.')
    } catch {
      setStatus('Clipboard unavailable. Select and copy the displayed text.')
    }
  }
  return <section className="wrap workbench" id="playground">
    <h2>Keycap Button</h2>
    <p>A tactile button with adjustable color, corners, and press depth.</p>
    <div className="panel">
      <div className="panelbar row"><strong>Live preview</strong><button className="key" onClick={() => { setSettings({}); setStatus('') }}>Reset</button></div>
      <div className="grid">
        <div className="stage"><KeycapButton color={color} textColor={textColor} radius={radius} depth={depth} disabled={disabled} onClick={() => setStatus('Preview button pressed.')}>{label || 'Button'}</KeycapButton></div>
        <div className="controls">
          <label>Label<input value={label} maxLength={48} onChange={event => set('label', event.target.value)} /></label>
          <label>Color<input type="color" value={color} onChange={event => set('color', event.target.value)} /></label>
          <label>Corner radius · {radius}px<input type="range" min="0" max="30" value={radius} onChange={event => set('radius', Number(event.target.value))} /></label>
          <label>Press depth · {depth}px<input type="range" min="0" max="12" value={depth} onChange={event => set('depth', Number(event.target.value))} /></label>
          <label className="check"><input type="checkbox" checked={disabled} onChange={event => set('disabled', event.target.checked)} /> Disabled</label>
        </div>
      </div>
      <div className="panelbar"><nav aria-label="Export view">{['Usage', 'Source', 'Install', 'Prompt'].map(name =>
        <button className="key" key={name} aria-pressed={name === tab} onClick={() => { setTab(name); setStatus(''); setSourceError('') }}>{name}</button>)}</nav></div>
      <div className="exports">
        <div className="row"><div>
          <label>Language<select value={language} onChange={event => selectVariant(setLanguage, event.target.value)}><option value="ts">TypeScript</option><option value="js">JavaScript</option></select></label>
          <label>Styling<select value={styling} onChange={event => selectVariant(setStyling, event.target.value)}><option value="css">CSS</option><option value="tailwind">Tailwind v4</option></select></label>
          {tab === 'Source' && files.length > 0 && <label>File<select value={fileIndex} onChange={event => { setFileIndex(Number(event.target.value)); setStatus('') }}>{files.map((file, index) => <option key={file.path} value={index}>{file.path}</option>)}</select></label>}
        </div><button className="key" disabled={!displayed} onClick={copy}>Copy {tab.toLowerCase()}</button></div>
        {tab === 'Install' && styling === 'tailwind' && <p>Requires Tailwind CSS v4 in the destination project.</p>}
        <pre tabIndex={0}>{displayed || sourceError || 'Loading source…'}</pre>
        <span role="status">{status}</span>
      </div>
    </div>
  </section>
}

function Catalog() {
  const [query, setQuery] = useState('')
  const matched = 'keycap button tactile interaction'.includes(query.trim().toLowerCase())
  return <article className="wrap catalog">
    <h1>Components.</h1>
    <label className="search">Search components<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search by name or interaction" /></label>
    {matched ? <a href={componentPath}><strong>Keycap Button ↗</strong>A raised button with customizable color and press depth.</a> : <p>No matching components.</p>}
  </article>
}

function Docs() {
  return <article className="wrap docs">
    <h1>Get started.</h1>
    <p>Pick a component, tune it in the preview, then copy its usage and install command.</p>
    <ol>
      <li>Open a React project configured for the shadcn CLI.</li>
      <li>Choose JavaScript or TypeScript and CSS or Tailwind v4. Tailwind variants expect Tailwind v4 configured in your project.</li>
      <li>Run the command from the Install tab, then paste the configured usage. Adjust the import path if your project uses a different alias.</li>
    </ol>
    <p>For manual installation, copy both files from Source and keep the stylesheet beside the component.</p>
    <a className="key primary" href={componentPath}>Try the Keycap Button ↗</a>
  </article>
}

function App() {
  const [theme, setTheme] = useState(getTheme)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem(themeKey, theme) } catch {}
  }, [theme])
  const path = location.pathname.replace(/\/$/, '') || '/'
  return <>
    <header><a className="brand" href="/"><b aria-hidden="true">▦</b>FRAMECRAFT UI</a><nav aria-label="Main">
      <a href="/components" aria-current={path.startsWith('/components') ? 'page' : undefined}>Components</a>
      <a href="/docs" aria-current={path === '/docs' ? 'page' : undefined}>Docs</a>
      <span className="themes" role="group" aria-label="Theme">{themes.map(([value, name]) =>
        <button key={value} aria-pressed={theme === value} onClick={() => setTheme(value)}>{name}</button>)}</span>
    </nav></header>
    <main>
      {path === '/' ? <>
        <section className="wrap hero"><div>
          <h1>Give your UI some character.</h1>
          <p>Try an interaction, tune every detail, and bring it into your React project.</p>
          <div className="actions"><a className="key primary" href="/components">Explore components ↘</a><a className="key" href="#playground">Try the button</a></div>
        </div><PixelScene theme={theme} /></section>
        <Workbench theme={theme} />
      </> : path === '/components' ? <Catalog /> : path === componentPath ? <Workbench theme={theme} /> :
        path === '/docs' ? <Docs /> : <article className="wrap"><h1>Page missing.</h1><a href="/components">Browse components ↗</a></article>}
    </main>
    <footer><span>Framecraft UI</span><a href="https://github.com/PavanDayanand/framecraft-ui">GitHub ↗</a></footer>
  </>
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
