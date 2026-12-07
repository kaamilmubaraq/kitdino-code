/**
 * Downloads the pinned MIT-licensed neetcode-gh/leetcode snapshot and writes our data to `.generated/`:
 * `problems.json` and one `content/<slug>.json` per problem (article, hints, solutions).
 * Run with `pnpm --filter @kitdino/code data`. The tarball is cached in `.cache/`.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  buildProblems,
  contentSlug,
  LANGUAGES,
  parseArticle,
  parseHints,
  type SiteRow,
  solutionPath,
} from '@kitdino/tools/dsa'
import extended from '@kitdino/tools/dsa/data/extended-250.json' with { type: 'json' }
import aliases from '@kitdino/tools/dsa/data/slug-aliases.json' with { type: 'json' }

const COMMIT = 'e3ba7727bd2bfefa0f3ba7970c9663f95c884cf4'
const root = join(import.meta.dirname, '..')
const cache = join(root, '.cache')
const out = join(root, '.generated')
const tarball = join(cache, `${COMMIT}.tar.gz`)
const repo = join(cache, `leetcode-${COMMIT}`)

async function download(): Promise<void> {
  if (existsSync(repo)) return
  mkdirSync(cache, { recursive: true })
  if (!existsSync(tarball)) {
    const res = await fetch(`https://codeload.github.com/neetcode-gh/leetcode/tar.gz/${COMMIT}`)
    if (!res.ok) throw new Error(`Download failed: HTTP ${res.status}`)
    writeFileSync(tarball, Buffer.from(await res.arrayBuffer()))
  }
  // Every OS we build on (Windows 10+, macOS, Linux) ships a tar command. A relative path, because GNU tar
  // (Git Bash) reads "D:\…" as a remote host.
  execFileSync('tar', ['-xzf', `${COMMIT}.tar.gz`], { cwd: cache })
}

function read(path: string): string {
  return readFileSync(join(repo, path), 'utf8')
}

await download()
if (!read('LICENSE').includes('MIT License'))
  throw new Error('The source repository is no longer MIT licensed')

const rows = JSON.parse(read('.problemSiteData.json')) as SiteRow[]
const problems = buildProblems({
  rows,
  aliases,
  extended: extended.map((e) => e.slug),
  exists: (path) => existsSync(join(repo, path)),
})

rmSync(out, { recursive: true, force: true })
mkdirSync(join(out, 'content'), { recursive: true })
writeFileSync(join(out, 'problems.json'), JSON.stringify(problems))
writeFileSync(join(out, 'LICENSE-neetcode-gh-leetcode.txt'), read('LICENSE'))

const reasons = new Map(extended.map((e) => [e.slug, e.reason]))
for (const p of problems) {
  const row = rows.find((r) => r.link.replace(/\/+$/, '') === p.slug)
  if (!row) continue
  const content = contentSlug(p.slug, aliases)
  const solutions = LANGUAGES.filter((l) => p.languages.includes(l.dir)).map((l) => ({
    lang: l.dir,
    code: read(solutionPath(row, l.dir)).replace(/\r\n/g, '\n'),
  }))
  writeFileSync(
    join(out, 'content', `${p.slug}.json`),
    JSON.stringify({
      article: p.hasArticle ? parseArticle(read(`articles/${content}.md`)) : [],
      hints: p.hasHints ? parseHints(read(`hints/${content}.md`)) : [],
      solutions,
      extendedReason: reasons.get(p.slug),
    }),
  )
}

const counts = (list: string) => problems.filter((p) => p.lists.some((l) => l === list)).length
console.log(
  `${problems.length} problems (Blind 75: ${counts('blind75')}, Core 150: ${counts('core150')}, Extended 250: ${counts('extended250')}),`,
  `${readdirSync(join(out, 'content')).length} content files,`,
  `${problems.filter((p) => p.lists.includes('core150') && !(p.hasArticle && p.hasHints)).length} core problems missing an article or hints`,
)
