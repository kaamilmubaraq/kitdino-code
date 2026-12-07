# kitdino code (open parts)

[code.kitdino.com](https://code.kitdino.com) is a free coding-interview roadmap: Blind 75, Core 150, Extended 250
and more, with explanations, hints, solutions and an in-browser Python and JavaScript runner. There are no accounts,
and your progress stays on your device. It also comes as a desktop app for Windows and Mac.

This repo holds the parts that are not design, under the MIT License:

| Path | What it is |
| --- | --- |
| `apps/code/scripts/data.ts` | Builds the problem data from the pinned, MIT-licensed `neetcode-gh/leetcode` snapshot |
| `apps/code/scripts/copy-pyodide.ts` | Copies the Pyodide runtime so Python runs offline |
| `apps/code/src/lib/` | Loading the data and the local progress store (solved, streaks, export and import) |
| `apps/code/src-tauri/` | The desktop app shell (Tauri 2) and its content security policy |
| `apps/code/wrangler.jsonc` | Static hosting on Cloudflare |
| `.github/workflows/` | The signed Mac build |

The roadmap engine, the problem statements and the code-runner harness are in
[kitdino-tools](https://github.com/kaamilmubaraq/kitdino-tools) (`src/dsa`). The site's design (pages, components,
styles and brand art) is not open source.

kitdino code is not affiliated with LeetCode or NeetCode.
