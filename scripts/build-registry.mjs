import { mkdir, readFile, writeFile } from 'node:fs/promises'
import ts from 'typescript'
import { catalog } from '../src/catalog.mjs'

const root = new URL('../', import.meta.url)
const output = new URL('public/r/', root)
await mkdir(output, { recursive: true })
const items = []
async function buildComponent({ slug, name: title, description }) {
  const componentSource = await readFile(new URL(`src/${slug}.tsx`, root), 'utf8')
  const source = "'use client'\n\n" + componentSource
  const styles = await Promise.all(['css', 'tailwind'].map(async styling => {
    const path = styling === 'css' ? `src/${slug}.css` : `src/${slug}.tailwind.css`
    return [styling, await readFile(new URL(path, root), 'utf8')]
  }))
  for (const [language, extension] of [['ts', 'tsx'], ['js', 'jsx']]) {
    const component = language === 'ts' ? source : ts.transpileModule(source, {
      compilerOptions: { jsx: ts.JsxEmit.Preserve, target: ts.ScriptTarget.ES2022 },
    }).outputText
    for (const [styling, css] of styles) {
      const name = `${slug}-${language}-${styling}`
      const files = [
        { path: `${slug}.${extension}`, type: 'registry:ui', content: component },
        { path: `${slug}.css`, type: 'registry:ui', content: css },
      ]
      const item = { name, type: 'registry:ui', title, description, files }
      items.push(item)
      await writeFile(new URL(`${name}.json`, output), JSON.stringify({
        $schema: 'https://ui.shadcn.com/schema/registry-item.json', ...item,
      }, null, 2))
    }
  }
}
for (const entry of catalog) await buildComponent(entry)
await writeFile(new URL('registry.json', output), JSON.stringify({
  $schema: 'https://ui.shadcn.com/schema/registry.json', name: 'framecraft-ui',
  homepage: 'https://github.com/PavanDayanand/framecraft-ui', items,
}, null, 2))
