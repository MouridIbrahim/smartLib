import { ArrowRight, Search } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { booksApi } from '../api/booksApi'
import BookCard from '../components/BookCard'
import { EmptyState, ErrorState, Spinner } from '../components/UI'
import { useAuth } from '../context/AuthContext'
import type { ApiError, Book } from '../types'

export default function HomePage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [books, setBooks] = useState<Book[]>([])
  const [genres, setGenres] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const [bookPage, genreList] = await Promise.all([booksApi.list({ size: 8 }), booksApi.genres()])
      setBooks(bookPage.content)
      setGenres(genreList)
    } catch (caught) {
      setError(caught as ApiError)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load() }, [])

  const search = (event: FormEvent) => {
    event.preventDefault()
    navigate(`/catalogue?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <div className="page home-page">
      <section className="welcome-panel">
        <div>
          <p className="eyebrow">Your library</p>
          <h1>Welcome back, {user?.name.split(' ')[0]}</h1>
          <p>Discover your next great read from the campus collection.</p>
          <form className="search-form hero-search" onSubmit={search}>
            <Search size={20} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by title or author" aria-label="Search books" />
            <button type="submit">Search</button>
          </form>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="book-stack"><span /><span /><span /></div>
        </div>
      </section>

      {genres.length > 0 && (
        <section className="section">
          <div className="section-heading"><h2>Browse by category</h2></div>
          <div className="genre-grid">
            {genres.map((genre) => (
              <Link key={genre} to={`/catalogue?genre=${encodeURIComponent(genre)}`} className="genre-chip">
                {genre}<ArrowRight size={15} />
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="section">
        <div className="section-heading">
          <div><p className="eyebrow">Curated for you</p><h2>Featured books</h2></div>
          <Link className="text-link" to="/catalogue">View all <ArrowRight size={16} /></Link>
        </div>
        {loading ? <Spinner /> : <ErrorState error={error} onRetry={load} />}
        {!loading && !error && (books.length ? (
          <div className="book-grid">{books.map((book) => <BookCard key={book.id} book={book} />)}</div>
        ) : <EmptyState title="No books yet" text="The catalogue is empty. Check back soon." />)}
      </section>
    </div>
  )
}
