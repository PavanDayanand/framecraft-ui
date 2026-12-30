import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { PixelScene } from './PixelScene'
import { catalog } from './catalog.mjs'
import { previews } from './previews'
import './site.css'

const themeKey = 'framecraft-theme'
const featured = catalog[0]
const componentPath = '/components/keycap-button'
const themes = [['violet', 'Violet'], ['mono', 'Black & white']]

function getTheme() {
  try { return localStorage.getItem(themeKey) === 'mono' ? 'mono' : 'violet' }
  catch { return 'violet' }
}

function Workbench({ theme, component }) {
  const preview = previews[component.slug]
  const { Component } = preview
  const defaultColor = theme === 'mono' ? '#171717' : '#8555f4'
  const [settings, setSettings] = useState({})
  const [language, setLanguage] = useState('ts')
  const [styling, setStyling] = useState('css')
  const [tab, setTab] = useState('Usage')
  const [status, setStatus] = useState('')
  const [source, setSource] = useState(null)
  const [fileIndex, setFileIndex] = useState(0)
  const [sourceError, setSourceError] = useState('')
  const values = { color: defaultColor, ...preview.defaults, ...settings }
  values.label ||= component.name
  const props = preview.props(values)
  const { children, ...attributes } = props
  const previewProps = preview.options
    ? { ...attributes, value: values.selection, defaultValue: undefined, onChange: event => set('selection', event.target.value) }
    : props
  const entry = `${component.slug}-${language}-${styling}`
  const install = `npx shadcn@latest add ${location.origin}/r/${entry}.json`
  const jsxAttributes = Object.entries(attributes)
    .map(([key, value]) => `${key}={${JSON.stringify(value)}}`).join(' ')
  const tag = component.name.replaceAll(' ', '')
  const element = children === undefined
    ? `<${tag} ${jsxAttributes} />`
    : `<${tag} ${jsxAttributes}>{${JSON.stringify(children)}}</${tag}>`
  const usage = `import { ${tag} } from "@/components/ui/${component.slug}"\n\n${element}`
  const prompt = `Add Framecraft UI’s ${component.name} to my existing React project. Run:\n\n${install}\n\n${styling === 'tailwind' ? 'Use the project’s Tailwind CSS v4 setup.\n\n' : ''}Use the configured component below and adapt its import path to the installed location.\n\n${usage}`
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
    <h2>{component.name}</h2>
    <p>{component.description}</p>
    <div className="panel">
      <div className="panelbar row"><strong>Live preview</strong><button className="key" onClick={() => { setSettings({}); setStatus('') }}>Reset</button></div>
      <div className="grid">
        <div className="stage"><Component {...previewProps} {...(component.slug === featured.slug ? { onClick: () => setStatus('Preview button pressed.') } : {})} /></div>
        <div className="controls">
          <label>Label<input value={settings.label ?? preview.defaults.label} maxLength={48} onChange={event => set('label', event.target.value)} /></label>
          <label>Color<input type="color" value={values.color} onChange={event => set('color', event.target.value)} /></label>
          {preview.options && <label>Selected option<select value={values.selection} onChange={event => set('selection', event.target.value)}>
            {preview.options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select></label>}
          {preview.ranges?.map(({ name, label, min, max, unit }) => <label key={name}>{label} · {values[name]}{unit}
            <input type="range" min={min} max={max} value={values[name]} onChange={event => set(name, Number(event.target.value))} />
          </label>)}
          {preview.checks?.map(name => <label className="check" key={name}><input type="checkbox" checked={values[name]} onChange={event => set(name, event.target.checked)} />{name === 'pulsing' ? 'Pulse animation' : 'Disabled'}</label>)}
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
    <div className="props">
      <h3>Props</h3>
      <table><thead><tr><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Behavior</th></tr></thead>
        <tbody>{component.props.map(([name, type, description]) =>
          <tr key={name}><th scope="row"><code>{name}</code></th><td><code>{type}</code></td><td>{description}</td></tr>)}</tbody>
      </table>
    </div>
  </section>
}

function Catalog() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [sort, setSort] = useState('featured')
  const categories = [...new Set(catalog.map(component => component.category))]
  const results = catalog.filter(({ name, description, category: group }) =>
    (!category || group === category) &&
    `${name} ${description} ${group}`.toLowerCase().includes(query.trim().toLowerCase()))
  if (sort === 'name') results.sort((first, second) => first.name.localeCompare(second.name))
  return <article className="wrap catalog">
    <h1>Components.</h1>
    <div className="catalog-filters">
      <label>Search<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search components" /></label>
      <label>Category<select value={category} onChange={event => setCategory(event.target.value)}><option value="">All categories</option>
        {categories.map(name => <option key={name}>{name}</option>)}
      </select></label>
      <label>Sort<select value={sort} onChange={event => setSort(event.target.value)}><option value="featured">Featured</option><option value="name">Name A–Z</option></select></label>
    </div>
    <div className="catalog-grid">{results.map(component => <a key={component.slug} href={`/components/${component.slug}`}>
      <span className="catalog-art" aria-hidden="true">{component.symbol}</span>
      <span className="catalog-category">{component.category}</span>
      <strong>{component.name} <span aria-hidden="true">↗</span></strong>
      <p>{component.description}</p>
    </a>)}</div>
    {results.length === 0 && <p role="status">No matching components.</p>}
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
    <h2>Manual installation</h2>
    <p>Copy both files from Source and keep the stylesheet beside the component.</p>
    <h2>Using the workbench</h2>
    <p>Usage carries the values you set in the preview. Source shows the reusable files. Install selects the registry variant. Prompt combines installation and your configured usage for a coding agent.</p>
    <h2>Component reference</h2>
    <ul>{catalog.map(component => <li key={component.slug}><a href={`/components/${component.slug}`}>{component.name} ↗</a></li>)}</ul>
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
  const component = catalog.find(item => path === `/components/${item.slug}`)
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
        <Workbench theme={theme} component={featured} />
      </> : path === '/components' ? <Catalog /> : component ? <Workbench key={component.slug} theme={theme} component={component} /> :
        path === '/docs' ? <Docs /> : <article className="wrap"><h1>Page missing.</h1><a href="/components">Browse components ↗</a></article>}
    </main>
    <footer><span>Framecraft UI</span><a href="https://github.com/PavanDayanand/framecraft-ui">GitHub ↗</a></footer>
  </>
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
