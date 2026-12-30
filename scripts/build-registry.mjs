import { mkdir, readFile, writeFile } from 'node:fs/promises'
import ts from 'typescript'

const root = new URL('../', import.meta.url)
const output = new URL('public/r/', root)
await mkdir(output, { recursive: true })
const componentSource = await readFile(new URL('src/keycap-button.tsx', root), 'utf8')
const source = "'use client'\n\n" + componentSource
const items = []
for (const language of ['ts', 'js']) {
  for (const styling of ['css', 'tailwind']) {
    const name = `keycap-button-${language}-${styling}`
    const extension = language === 'ts' ? 'tsx' : 'jsx'
    const component = language === 'ts' ? source : ts.transpileModule(source, {
      compilerOptions: { jsx: ts.JsxEmit.Preserve, target: ts.ScriptTarget.ES2022 },
    }).outputText
    const cssPath = styling === 'css' ? 'src/keycap-button.css' : 'src/keycap-button.tailwind.css'
    const files = [
      { path: `keycap-button.${extension}`, type: 'registry:ui', content: component },
      { path: 'keycap-button.css', type: 'registry:ui', content: await readFile(new URL(cssPath, root), 'utf8') },
    ]
    const item = { name, type: 'registry:ui', title: 'Keycap Button',
      description: 'A tactile button with configurable color, corner radius, and press depth.', files }
    items.push(item)
    await writeFile(new URL(`${name}.json`, output), JSON.stringify({
      $schema: 'https://ui.shadcn.com/schema/registry-item.json', ...item,
    }, null, 2))
  }
}
await writeFile(new URL('registry.json', output), JSON.stringify({
  $schema: 'https://ui.shadcn.com/schema/registry.json', name: 'framecraft-ui',
  homepage: 'https://github.com/PavanDayanand/framecraft-ui', items,
}, null, 2))
