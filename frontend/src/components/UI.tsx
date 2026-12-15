import { AlertCircle, LoaderCircle } from 'lucide-react'
import type { ApiError } from '../types'

export function Spinner({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="loading" role="status">
      <LoaderCircle className="spin" size={22} />
      <span>{label}</span>
    </div>
  )
}

export function ErrorState({ error, onRetry }: { error: string | ApiError | null; onRetry?: () => void }) {
  if (!error) return null
  const message = typeof error === 'string' ? error : error.message
  return (
    <div className="error-state" role="alert">
      <AlertCircle size={20} />
      <span>{message}</span>
      {onRetry && <button className="link-button" onClick={onRetry}>Try again</button>}
    </div>
  )
}

export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="empty-state">
      <div className="empty-mark">SL</div>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  )
}

export function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase()
  return <span className={`status status-${normalized}`}>{status}</span>
}
