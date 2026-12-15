import { ArrowRight, BookMarked } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Book } from '../types'

export default function BookCard({ book }: { book: Book }) {
  return (
    <article className="book-card">
      <div className="book-cover">
        <BookMarked size={36} />
        <span>{book.genre || 'General'}</span>
      </div>
      <div className="book-card-body">
        <h3>{book.title}</h3>
        <p>{book.author}</p>
        {book.predictedGenre && book.predictedGenreConfidence != null && (
          <div className="book-prediction">
            <span>Model genre: <strong>{book.predictedGenre}</strong></span>
            <small>{Math.round(book.predictedGenreConfidence * 100)}% confidence (not calibrated)</small>
          </div>
        )}
        <div className="book-card-meta">
          <span className={book.available ? 'availability available' : 'availability unavailable'}>
            {book.available ? `${book.availableCopies} available` : 'Unavailable'}
          </span>
          <Link to={`/books/${book.id}`} aria-label={`View ${book.title}`}>
            View <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  )
}
