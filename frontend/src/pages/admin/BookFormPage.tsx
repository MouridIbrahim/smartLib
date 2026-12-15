import { ArrowLeft, Sparkles } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { booksApi } from '../../api/booksApi'
import { ErrorState, Spinner } from '../../components/UI'
import type { ApiError, BookRequest } from '../../types'

const initial: BookRequest = {
  title: '', author: '', description: '', isbn: '', publicationYear: undefined,
  genre: '', predictedGenre: '', predictedGenreConfidence: undefined, totalCopies: 1, availableCopies: 1,
}

export default function BookFormPage() {
  const { id } = useParams()
  const editing = Boolean(id)
  const navigate = useNavigate()
  const [form, setForm] = useState<BookRequest>(initial)
  const [loading, setLoading] = useState(editing)
  const [saving, setSaving] = useState(false)
  const [predicting, setPredicting] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)
  const [prediction, setPrediction] = useState<{ genre: string; confidence: number } | null>(null)

  useEffect(() => {
    if (!id) return
    booksApi.get(Number(id)).then((book) => {
      setForm({
        title: book.title, author: book.author, description: book.description || '',
        isbn: book.isbn || '', publicationYear: book.publicationYear,
        genre: book.genre || '', predictedGenre: book.predictedGenre || '',
        predictedGenreConfidence: book.predictedGenreConfidence,
        totalCopies: book.totalCopies, availableCopies: book.availableCopies,
      })
      if (book.predictedGenre && book.predictedGenreConfidence != null) {
        setPrediction({ genre: book.predictedGenre, confidence: book.predictedGenreConfidence })
      }
    }).catch((caught) => setError(caught as ApiError)).finally(() => setLoading(false))
  }, [id])

  const update = (field: keyof BookRequest, value: string | number | undefined) => {
    const predictionChanged = field === 'title' || field === 'description'
    setForm((current) => ({
      ...current,
      [field]: value,
      ...(predictionChanged ? { predictedGenre: '', predictedGenreConfidence: undefined } : {}),
    }))
    if (predictionChanged) setPrediction(null)
  }

  const predict = async () => {
    if (!form.title.trim() || !form.description?.trim()) {
      setError({ status: 400, error: 'Validation', message: 'Enter a title and description before predicting.' })
      return
    }
    setPredicting(true)
    setError(null)
    try {
      const result = await booksApi.predictGenre(form.title, form.description)
      setPrediction({ genre: result.predictedGenre, confidence: result.confidence })
      setForm((current) => ({
        ...current,
        predictedGenre: result.predictedGenre,
        predictedGenreConfidence: result.confidence,
      }))
    } catch (caught) {
      setError(caught as ApiError)
    } finally {
      setPredicting(false)
    }
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const body: BookRequest = {
        ...form,
        isbn: form.isbn?.trim() || undefined,
        description: form.description?.trim() || undefined,
        genre: form.genre?.trim() || undefined,
        predictedGenre: form.predictedGenre?.trim() || undefined,
        publicationYear: form.publicationYear || undefined,
      }
      if (editing) await booksApi.update(Number(id), body)
      else await booksApi.create(body)
      navigate('/admin/books')
    } catch (caught) {
      setError(caught as ApiError)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Spinner label="Loading book..." />

  return (
    <div className="page">
      <Link className="back-link" to="/admin/books"><ArrowLeft size={16} /> Back to book management</Link>
      <div className="page-heading"><div><p className="eyebrow">{editing ? 'Edit catalogue item' : 'New catalogue item'}</p><h1>{editing ? 'Edit book' : 'Add a book'}</h1></div></div>
      <ErrorState error={error} />
      <form className="form-card" onSubmit={submit}>
        <div className="form-grid">
          <label className="span-2">Title *<input required maxLength={255} value={form.title} onChange={(e) => update('title', e.target.value)} /></label>
          <label>Author *<input required maxLength={255} value={form.author} onChange={(e) => update('author', e.target.value)} /></label>
          <label>ISBN<input value={form.isbn || ''} onChange={(e) => update('isbn', e.target.value)} placeholder="978-..." /></label>
          <label>Publication year<input type="number" min="0" max="2100" value={form.publicationYear ?? ''} onChange={(e) => update('publicationYear', e.target.value ? Number(e.target.value) : undefined)} /></label>
          <label>Total copies *<input type="number" required min="0" value={form.totalCopies} onChange={(e) => update('totalCopies', Number(e.target.value))} /></label>
          <label className="span-2">Description<textarea rows={6} maxLength={100000} value={form.description || ''} onChange={(e) => update('description', e.target.value)} /></label>
          <label>Genre<input maxLength={100} value={form.genre || ''} onChange={(e) => update('genre', e.target.value)} placeholder="Enter or predict a genre" /></label>
          <label>Predicted genre<input readOnly maxLength={100} value={form.predictedGenre || ''} placeholder="No prediction yet" /></label>
        </div>
        {prediction && (
          <div className="prediction-result">
            <Sparkles size={18} />
            <span><strong>{prediction.genre}</strong><small>{Math.round(prediction.confidence * 100)}% model confidence</small></span>
            <button type="button" className="secondary-button" onClick={() => update('genre', prediction.genre)}>Use prediction</button>
          </div>
        )}
        <div className="form-actions">
          <button type="button" className="secondary-button" onClick={predict} disabled={predicting}><Sparkles size={17} />{predicting ? 'Predicting...' : 'Predict genre'}</button>
          <button type="submit" className="primary-button" disabled={saving}>{saving ? 'Saving...' : editing ? 'Save changes' : 'Create book'}</button>
        </div>
      </form>
    </div>
  )
}
