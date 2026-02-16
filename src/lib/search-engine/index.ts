import { STOP_WORDS } from '../stop-words'
import { compose } from '../utils'

type Token = string

function tokenize(text: string): Token[] {
  return text
    .normalize('NFKD')
    .split(/\s/)
    .filter(Boolean)
    .map((s) => s.toLowerCase().replace(/[^a-z0-9]/g, ''))
}

function removeStopWords(tokens: Token[]): Token[] {
  return tokens.filter((tok) => !STOP_WORDS.has(tok))
}

function trimSuffix(tokens: Token[]): Token[] {
  const suffixes = ['ment', 'tions', 'tion', 'ing', 'ed', 'ly', 'es', 's']
  return tokens.map((tok) => {
    for (const suffix of suffixes) {
      if (tok.endsWith(suffix) && tok.length > suffix.length + 2) {
        tok = tok.slice(0, -suffix.length)
        break
      }
    }
    return tok
  })
}

export function createTokens(text: string): Token[] {
  return compose<string, Token[]>(trimSuffix, removeStopWords, tokenize)(text)
}

export function createIIndex(documents: string[], tokenizer: typeof tokenize) {
  const iindex = {} as {
    [token: string]: {
      idf: number
      docs: { id: number; tf: number }[]
    }
  }

  documents.forEach((text, i) => {
    const tokens = tokenizer(text)
    const scores: Record<string, number> = {}

    for (const tok of tokens) {
      scores[tok] ??= 0
      scores[tok] += 1
    }
    for (const tok in scores) {
      iindex[tok] ??= { idf: 0, docs: [] }
      iindex[tok].docs.push({ id: i, tf: scores[tok]! / tokens.length })
    }
  })

  for (const tok in iindex) {
    const doc = iindex[tok]
    if (!doc) continue
    // idf smooth
    // https://en.wikipedia.org/wiki/Tf%E2%80%93idf#Inverse_document_frequency
    doc.idf = Math.log(documents.length / (1 + doc.docs.length)) + 1
  }

  return iindex
}

export function search(query: string, iindex: ReturnType<typeof createIIndex>) {
  if (!query) return undefined

  const tokens = createTokens(query)
  const scores: Record<string, number> = {}

  for (const tok of tokens) {
    const index = iindex[tok]
    if (!index) continue

    index.docs.forEach((doc) => {
      scores[doc.id] ??= 0
      scores[doc.id]! += doc.tf * index.idf
    })
  }

  return Object.entries(scores)
    .map(([docId, score]) => ({ id: +docId, score }))
    .sort((a, b) => b.score - a.score)
}
