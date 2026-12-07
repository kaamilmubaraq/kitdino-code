/**
 * Copies the Pyodide runtime (MPL-2.0, unmodified) from node_modules into `public/pyodide/`, so Python runs from
 * our own origin and the desktop app works offline. Only the files `loadPyodide` fetches for plain Python are
 * copied; no extra Python packages. Runs before `dev` and `build`.
 */
import { copyFileSync, existsSync, mkdirSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

const FILES = ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json']

const source = dirname(createRequire(import.meta.url).resolve('pyodide/package.json'))
const target = join(import.meta.dirname, '..', 'public', 'pyodide')
mkdirSync(target, { recursive: true })

let bytes = 0
for (const file of FILES) {
  const from = join(source, file)
  const to = join(target, file)
  if (!existsSync(to) || statSync(to).size !== statSync(from).size) copyFileSync(from, to)
  bytes += statSync(to).size
}
console.log(
  `pyodide: copied ${FILES.length} files (${(bytes / 1024 / 1024).toFixed(1)} MiB) to public/pyodide`,
)
