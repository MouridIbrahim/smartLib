import { Edit3, RotateCcw, Search, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { booksApi } from '../../api/booksApi'
import { EmptyState, ErrorState, Spinner, StatusBadge } from '../../components/UI'
import type { ApiError, Book, Page } from '../../types'

export default function AdminBooksPage() {
  const [query, setQuery] = useState('')
  const [includeArchived, setIncludeArchived] = useState(false)
  const [result, setResult] = useState<Page<Book> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)
  const [notice, setNotice] = useState('')

  const load = async (page = 0) => {
    setLoading(true)
    setError(null)
    try { setResult(await booksApi.list({ q: query || undefined, includeArchived, page, size: 20 })) } catch (caught) { setError(caught as ApiError) } finally { setLoading(false) }
  }
  useEffect(() => { void load() }, [includeArchived])

  const remove = async (book: Book) => {
    if (!window.confirm(`Delete or archive "${book.title}"?`)) return
    setError(null)
    try {
      const response = await booksApi.delete(book.id)
      setNotice(response.result === 'ARCHIVED' ? 'Book archived successfully.' : 'Book deleted successfully.')
      await load(result?.page || 0)
    } catch (caught) { setError(caught as ApiError) }
  }

  const restore = async (book: Book) => {
    try { await booksApi.restore(book.id); setNotice('Book restored successfully.'); await load() } catch (caught) { setError(caught as ApiError) }
  }

  return (
    <div className="page">
      <div className="page-heading">
        <div><p className="eyebrow">Library catalogue</p><h1>Book management</h1></div>
        <Link className="primary-button" to="/admin/books/new">Add new book</Link>
      </div>
      {notice && <div className="success-state" role="status">{notice}</div>}
      <div className="catalogue-toolbar">
        <form className="search-form" onSubmit={(e) => { e.preventDefault(); void load() }}>
          <Search size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search books" />
        </form>
        <label className="checkbox-filter"><input type="checkbox" checked={includeArchived} onChange={(e) => setIncludeArchived(e.target.checked)} />Include archived</label>
      </div>
      {loading ? <Spinner /> : <ErrorState error={error} onRetry={() => load()} />}
      {!loading && !error && (result?.content.length ? (
        <div className="table-card">
          <table>
            <thead><tr><th>Title</th><th>Genre</th><th>Copies</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {result.content.map((book) => (
                <tr key={book.id}>
                  <td><strong>{book.title}</strong><small>{book.author}</small></td>
                  <td>{book.genre || 'Unclassified'}</td>
                  <td>{book.availableCopies} / {book.totalCopies}</td>
                  <td><StatusBadge status={book.archived ? 'Archived' : book.available ? 'Available' : 'Unavailable'} /></td>
                  <td>
                    <div className="row-actions">
                      {!book.archived && <Link className="icon-button" to={`/admin/books/${book.id}/edit`} aria-label={`Edit ${book.title}`}><Edit3 size={16} /></Link>}
                      {book.archived ? <button className="icon-button" onClick={() => restore(book)} aria-label={`Restore ${book.title}`}><RotateCcw size={16} /></button> : <button className="icon-button danger" onClick={() => remove(book)} aria-label={`Delete ${book.title}`}><Trash2 size={16} /></button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <EmptyState title="No books found" text="Add a book or change your search." />)}
    </div>
  )
}
