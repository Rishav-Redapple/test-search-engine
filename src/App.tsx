import './index.css'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group'
import { Search } from 'lucide-react'

import {
  Card,
  CardDescription,
  CardAction,
  CardHeader,
} from '@/components/ui/card'
import { useMemo, useState } from 'react'
import { createIIndex, createTokens, search } from './lib/search-engine'
import { documents } from './lib/datasets'

const IINDEX = createIIndex(documents, createTokens)

type Props = {
  content: string
  score: number | string
}
export function Article(props: Props) {
  return (
    <Card className="bg-background mx-auto w-full">
      <CardHeader className="gap-y-0">
        <CardDescription className="text-card-foreground">
          {props.content}
        </CardDescription>
        <CardAction className="text-muted-foreground text-sm">
          Score: {props.score}
        </CardAction>
      </CardHeader>
    </Card>
  )
}

type SearchbarProps = {
  totalResult: number
  onSearch: (text: string) => void
}

function Searchbar({ totalResult, onSearch }: SearchbarProps) {
  const [text, setText] = useState('')

  return (
    <div className="rounded-b-2xl">
      <InputGroup className="mx-auto max-w-sm">
        <InputGroupInput
          placeholder="Search the articles below"
          onChange={(e) => {
            const { value } = e.target
            setText(value)
            onSearch(value.trim())
          }}
          value={text}
        />
        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
        <InputGroupAddon align="inline-end">
          {totalResult} results
        </InputGroupAddon>
      </InputGroup>
    </div>
  )
}

function Header({ totalResult, onSearch }: SearchbarProps) {
  return (
    <section className="bg-background sticky top-0 space-y-5 py-6">
      <header className="flex items-end gap-2">
        <h1 className="text-2xl leading-none font-bold tracking-wide">Kirk</h1>
        <p className="text-muted-foreground text-sm">
          A very smol search engine
        </p>
      </header>
      <Searchbar onSearch={onSearch} totalResult={totalResult} />
    </section>
  )
}

export function App() {
  const [text, setText] = useState('')
  const results = useMemo(() => search(text, IINDEX), [text])

  return (
    <div className="mx-auto max-w-xl divide-y-2 px-5">
      <Header onSearch={setText} totalResult={results?.length ?? 0} />
      <section className="py-5">
        <ul className="space-y-2">
          {!results ? (
            <>
              <li className="text-muted-foreground text-sm font-medium">
                Showing all {documents.length} results
              </li>
              {documents.map((text, i) => (
                <Article key={i} content={text} score={0} />
              ))}
            </>
          ) : results.length == 0 ? (
            <li className="text-muted-foreground text-center text-sm font-medium">
              No search results found
            </li>
          ) : (
            results.map((result) => {
              const article = documents[result.id]

              return !article ? (
                <li key={0}>This should not happen</li>
              ) : (
                <li key={result.id}>
                  <Article content={article} score={result.score.toFixed(2)} />
                </li>
              )
            })
          )}
        </ul>
      </section>
    </div>
  )
}

export default App
