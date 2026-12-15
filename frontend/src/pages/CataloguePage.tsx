import { Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { booksApi } from '../api/booksApi'
import BookCard from '../components/BookCard'
import { EmptyState, ErrorState, Spinner } from '../components/UI'
import type { ApiError, Book, Page } from '../types'

export default function CataloguePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialQuery = searchParams.get('q') || ''
  const initialGenre = searchParams.get('genre') || ''
  const [query, setQuery] = useState(initialQuery)
  const [genre, setGenre] = useState(initialGenre)
  const [genres, setGenres] = useState<string[]>([])
  const [availableOnly, setAvailableOnly] = useState(false)
  const [result, setResult] = useState<Page<Book> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)

  const load = async (page = 0) => {
    setLoading(true)
    setError(null)
    try {
      const [pageResult, genreResult] = await Promise.all([
        booksApi.list({ q: query || undefined, genre: genre || undefined, available: availableOnly || undefined, page, size: 12 }),
        genres.length ? Promise.resolve(genres) : booksApi.genres(),
      ])
      setResult(pageResult)
      if (!genres.length) setGenres(genreResult as string[])
    } catch (caught) {
      setError(caught as ApiError)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [query, genre, availableOnly])

  const applyQuery = () => {
    const next = new URLSearchParams()
    if (query) next.set('q', query)
    if (genre) next.set('genre', genre)
    setSearchParams(next)
  }

  return (
    <div className="page">
      <div className="page-heading">
        <div><p className="eyebrow">Explore the collection</p><h1>Book catalogue</h1></div>
      </div>
      <div className="catalogue-toolbar">
        <form className="search-form" onSubmit={(e) => { e.preventDefault(); applyQuery(); void load(0) }}>
          <Search size={18} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title or author" />
        </form>
        <select value={genre} onChange={(e) => setGenre(e.target.value)} aria-label="Filter by genre">
          <option value="">All genres</option>
          {genres.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <label className="checkbox-filter">
          <input type="checkbox" checked={availableOnly} onChange={(e) => setAvailableOnly(e.target.checked)} />
          Available only
        </label>
      </div>
      {loading ? <Spinner /> : <ErrorState error={error} onRetry={() => load()} />}
      {!loading && !error && (result?.content.length ? (
        <>
          <p className="result-count">{result.totalElements} books found</p>
          <div className="book-grid">{result.content.map((book) => <BookCard key={book.id} book={book} />)}</div>
          {result.totalPages > 1 && (
            <div className="pagination">
              <button disabled={result.first} onClick={() => load(result.page - 1)}>Previous</button>
              <span>Page {result.page + 1} of {result.totalPages}</span>
              <button disabled={result.last} onClick={() => load(result.page + 1)}>Next</button>
            </div>
          )}
        </>
      ) : <EmptyState title="No books found" text="Try changing your search or filters." />)}
    </div>
  )
}
