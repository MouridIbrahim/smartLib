import { useEffect, useState } from 'react'
import { loansApi } from '../../api/loansApi'
import { EmptyState, ErrorState, Spinner, StatusBadge } from '../../components/UI'
import type { ApiError, Loan, LoanStatus, Page } from '../../types'

export default function AdminLoansPage() {
  const [status, setStatus] = useState<LoanStatus | ''>('')
  const [result, setResult] = useState<Page<Loan> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)

  const load = async (page = 0) => {
    setLoading(true)
    setError(null)
    try { setResult(await loansApi.all(status || undefined, page, 20)) } catch (caught) { setError(caught as ApiError) } finally { setLoading(false) }
  }
  useEffect(() => { void load() }, [status])

  const returnLoan = async (id: number) => {
    try { await loansApi.returnLoan(id); await load(result?.page || 0) } catch (caught) { setError(caught as ApiError) }
  }

  return (
    <div className="page">
      <div className="page-heading"><div><p className="eyebrow">Circulation</p><h1>Loan records</h1></div><select value={status} onChange={(e) => setStatus(e.target.value as LoanStatus | '')}><option value="">All statuses</option><option value="ACTIVE">Active</option><option value="OVERDUE">Overdue</option><option value="RETURNED">Returned</option></select></div>
      {loading ? <Spinner /> : <ErrorState error={error} onRetry={() => load()} />}
      {!loading && !error && (result?.content.length ? (
        <div className="table-card"><table><thead><tr><th>Member</th><th>Book</th><th>Borrowed</th><th>Due</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>{result.content.map((loan) => <tr key={loan.id}><td><strong>{loan.userName}</strong><small>{loan.userEmail}</small></td><td><strong>{loan.bookTitle}</strong><small>{loan.bookAuthor}</small></td><td>{new Date(loan.borrowedAt).toLocaleDateString()}</td><td>{new Date(loan.dueAt).toLocaleDateString()}</td><td><StatusBadge status={loan.status} /></td><td>{loan.status !== 'RETURNED' && <button className="secondary-button" onClick={() => returnLoan(loan.id)}>Process return</button>}</td></tr>)}</tbody>
        </table></div>
      ) : <EmptyState title="No loan records" text="Loan activity will appear here." />)}
    </div>
  )
}
