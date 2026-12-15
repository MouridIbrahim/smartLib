import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import BookCard from '../components/BookCard'
import type { Book } from '../types'

const book: Book = {
  id: 1,
  title: 'The Example Book',
  author: 'A. Reader',
  genre: 'Fantasy',
  predictedGenre: 'Fantasy',
  predictedGenreConfidence: 0.87,
  totalCopies: 2,
  availableCopies: 2,
  available: true,
  archived: false,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
}

describe('BookCard', () => {
  it('shows a saved genre prediction score to catalogue users', () => {
    render(
      <MemoryRouter>
        <BookCard book={book} />
      </MemoryRouter>,
    )

    expect(screen.getByText('Model genre:')).toBeInTheDocument()
    expect(screen.getByText('Fantasy', { selector: 'strong' })).toBeInTheDocument()
    expect(screen.getByText('87% confidence (not calibrated)')).toBeInTheDocument()
  })

  it('does not show a score when the book has no saved prediction', () => {
    const { container } = render(
      <MemoryRouter>
        <BookCard book={{ ...book, predictedGenreConfidence: undefined }} />
      </MemoryRouter>,
    )

    expect(within(container).queryByText(/confidence/)).not.toBeInTheDocument()
  })
})
