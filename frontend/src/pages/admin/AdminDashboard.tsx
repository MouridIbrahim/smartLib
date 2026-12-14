import { BookCopy, CircleCheck, Clock3, Library, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminApi } from '../../api/adminApi'
import { ErrorState, Spinner } from '../../components/UI'
import type { ApiError, DashboardSummary } from '../../types'

export default function AdminDashboard() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)

  const load = async () => {
    setLoading(true)
    setError(null)
    try { setSummary(await adminApi.dashboard()) } catch (caught) { setError(caught as ApiError) } finally { setLoading(false) }
  }

  useEffect(() => { void load() }, [])

  if (loading) return <Spinner label="Loading dashboard..." />
  if (error) return <ErrorState error={error} onRetry={load} />
  if (!summary) return null

  const cards = [
    { label: 'Total books', value: summary.totalBooks, icon: Library, tone: 'navy' },
    { label: 'Available copies', value: summary.availableCopies, icon: CircleCheck, tone: 'green' },
    { label: 'Active loans', value: summary.activeLoans, icon: BookCopy, tone: 'amber' },
    { label: 'Overdue loans', value: summary.overdueLoans, icon: Clock3, tone: 'red' },
    { label: 'Registered users', value: summary.registeredUsers, icon: Users, tone: 'blue' },
  ]

  return (
    <div className="page">
      <div className="page-heading">
        <div><p className="eyebrow">Administration</p><h1>Library overview</h1></div>
        <Link className="primary-button" to="/admin/books/new">Add new book</Link>
      </div>
      <div className="stat-grid">
        {cards.map(({ label, value, icon: Icon, tone }) => (
          <article className="stat-card" key={label}>
            <div className={`stat-icon ${tone}`}><Icon size={21} /></div>
            <div><strong>{value}</strong><span>{label}</span></div>
          </article>
        ))}
      </div>
      <section className="dashboard-grid">
        <article className="panel">
          <h2>Catalogue health</h2>
          <div className="copy-progress">
            <div className="progress-label"><span>Copies on shelf</span><strong>{summary.availableCopies} / {summary.totalCopies}</strong></div>
            <div className="progress-track"><span style={{ width: `${summary.totalCopies ? (summary.availableCopies / summary.totalCopies) * 100 : 0}%` }} /></div>
          </div>
          <div className="health-list">
            <div><span>Available titles</span><strong>{summary.availableBooks}</strong></div>
            <div><span>Total titles</span><strong>{summary.totalBooks}</strong></div>
            <div><span>Active loans</span><strong>{summary.activeLoans}</strong></div>
          </div>
        </article>
        <article className="panel">
          <h2>Quick actions</h2>
          <div className="quick-actions">
            <Link to="/admin/books"><Library size={18} /><span><strong>Manage books</strong><small>Search, edit, archive or restore</small></span></Link>
            <Link to="/admin/loans"><BookCopy size={18} /><span><strong>Manage loans</strong><small>Review and process returns</small></span></Link>
            <Link to="/admin/users"><Users size={18} /><span><strong>Registered users</strong><small>View library members</small></span></Link>
          </div>
        </article>
      </section>
    </div>
  )
}
