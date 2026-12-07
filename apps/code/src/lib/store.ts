/** Everything the learner changes, kept in localStorage so it works offline and in the desktop app. */

import {
  DIFFICULTIES,
  type Difficulty,
  EMPTY_PROGRESS,
  importProgress,
  LIST_IDS,
  type ListId,
  localDay,
  markSolved,
  markUnsolved,
  type Progress,
  type RunLanguage,
} from '@kitdino/tools/dsa'
import { persistentAtom } from '@nanostores/persistent'
import { useStore } from '@nanostores/react'
import type { ReadableAtom } from 'nanostores'
import { useEffect, useState } from 'react'

function decodeProgress(text: string): Progress {
  try {
    return importProgress(text)
  } catch {
    // A damaged entry must never break the page; start fresh instead.
    return EMPTY_PROGRESS
  }
}

function encodeProgress(progress: Progress): string {
  return JSON.stringify({ app: 'kitdino-code', version: 1, solved: progress.solved })
}

export const $progress = persistentAtom<Progress>('kitdino-code:progress', EMPTY_PROGRESS, {
  encode: encodeProgress,
  decode: decodeProgress,
})

export const $list = persistentAtom<ListId>('kitdino-code:list', 'core150', {
  encode: (id) => id,
  decode: (text) => (LIST_IDS.includes(text as ListId) ? (text as ListId) : 'core150'),
})

export type DifficultyFilter = Difficulty | 'all'

/** Which difficulties the roadmap counts and lists; shared by the roadmap and the topic panel. */
export const $difficulty = persistentAtom<DifficultyFilter>('kitdino-code:difficulty', 'all', {
  encode: (value) => value,
  decode: (text) => (DIFFICULTIES.includes(text as Difficulty) ? (text as Difficulty) : 'all'),
})

/** Language of the code editor. */
export const $runLanguage = persistentAtom<RunLanguage>('kitdino-code:run-language', 'python', {
  encode: (value) => value,
  decode: (text) => (text === 'javascript' ? 'javascript' : 'python'),
})

/** Solution language shown first (a repo folder name such as `python`). */
export const $language = persistentAtom<string>('kitdino-code:language', 'python')

export function setSolved(slug: string, solved: boolean): void {
  const progress = $progress.get()
  $progress.set(solved ? markSolved(progress, slug, localDay(new Date())) : markUnsolved(progress, slug))
}

export const LIST_LABELS: Readonly<Record<ListId, string>> = {
  blind75: 'Blind 75',
  core150: 'Core 150',
  extended250: 'Extended 250',
  all: 'All problems',
}

/**
 * Reads a stored value only after the first render. Pages are prerendered without the learner's data, so using the
 * saved value straight away would make React's hydration fail.
 */
export function useSavedStore<T>(store: ReadableAtom<T>, prerendered: T): T {
  const value = useStore(store)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted ? value : prerendered
}
