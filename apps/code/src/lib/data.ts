/** Build-time access to the data written by `pnpm data` (never shipped to the browser as a whole). */
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  type ArticleSegment,
  type Hint,
  type Problem,
  parseStatement,
  type Statement,
} from '@kitdino/tools/dsa'
import problemsJson from '../../.generated/problems.json'

export const problems = problemsJson as Problem[]

export interface ProblemContent {
  article: ArticleSegment[]
  hints: Hint[]
  solutions: { lang: string; code: string }[]
  extendedReason?: string
}

export function problemContent(slug: string): ProblemContent {
  // Astro builds from the app folder; import.meta.url would point into the bundled output instead.
  const path = join(process.cwd(), '.generated', 'content', `${slug}.json`)
  return JSON.parse(readFileSync(path, 'utf8')) as ProblemContent
}

/** Our own statement for a problem, or undefined while it has none yet. */
export function problemStatement(slug: string): Statement | undefined {
  const path = join(process.cwd(), '..', '..', 'packages', 'tools', 'src', 'dsa', 'statements', `${slug}.md`)
  return existsSync(path) ? parseStatement(readFileSync(path, 'utf8')) : undefined
}

/** The few fields the interactive pages need, to keep each page's inline data small. */
export type ProblemSummary = Pick<Problem, 'slug' | 'title' | 'topic' | 'difficulty' | 'lists' | 'video'>

export function summaries(): ProblemSummary[] {
  return problems.map(({ slug, title, topic, difficulty, lists, video }) =>
    video ? { slug, title, topic, difficulty, lists, video } : { slug, title, topic, difficulty, lists },
  )
}
