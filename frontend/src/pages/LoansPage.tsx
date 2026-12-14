import { useEffect, useState } from 'react'
import { loansApi } from '../api/loansApi'
import { EmptyState, ErrorState, Spinner, StatusBadge } from '../components/UI'
import type { ApiError, Loan, LoanStatus, Page } from '../types'

export default function LoansPage({ history = false }: { history?: boolean }) {
  const [status, setStatus] = useState<LoanStatus | ''>('')
  const [result, setResult] = useState<Page<Loan> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)
  const [returning, setReturning] = useState<number | null>(null)

  const load = async (page = 0) => {
    setLoading(true)
    setError(null)
    try {
      setResult(await loansApi.my(status || undefined, page, 20))
    } catch (caught) { setError(caught as ApiError) } finally { setLoading(false) }
  }

  useEffect(() => { void load() }, [status])

  const returnBook = async (loanId: number) => {
    setReturning(loanId)
    setError(null)
    try { await loansApi.returnLoan(loanId); await load(result?.page || 0) } catch (caught) { setError(caught as ApiError) } finally { setReturning(null) }
  }

  return (
    <div className="page">
      <div className="page-heading">
        <div><p className="eyebrow">{history ? 'Past activity' : 'Your shelf'}</p><h1>{history ? 'Borrowing history' : 'My borrowed books'}</h1></div>
        <select value={status} onChange={(e) => setStatus(e.target.value as LoanStatus | '')} aria-label="Filter loans">
          <option value="">All statuses</option>
          {!history && <><option value="ACTIVE">Active</option><option value="OVERDUE">Overdue</option></>}
          <option value="RETURNED">Returned</option>
        </select>
      </div>
      {loading ? <Spinner /> : <ErrorState error={error} onRetry={() => load()} />}
      {!loading && !error && (result?.content.length ? (
        <div className="table-card">
          <table>
            <thead><tr><th>Book</th><th>Borrowed</th><th>Due date</th><th>Status</th>{!history && <th>Action</th>}</tr></thead>
            <tbody>
              {result.content.map((loan) => (
                <tr key={loan.id}>
                  <td><strong>{loan.bookTitle}</strong><small>{loan.bookAuthor}</small></td>
                  <td>{new Date(loan.borrowedAt).toLocaleDateString()}</td>
                  <td>{new Date(loan.dueAt).toLocaleDateString()}</td>
                  <td><StatusBadge status={loan.status} /></td>
                  {!history && <td>{loan.status !== 'RETURNED' && <button className="secondary-button" disabled={returning === loan.id} onClick={() => returnBook(loan.id)}>{returning === loan.id ? 'Returning...' : 'Return'}</button>}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <EmptyState title={history ? 'No borrowing history' : 'Nothing borrowed'} text={history ? 'Returned books will appear here.' : 'Browse the catalogue to borrow a book.'} />)}
    </div>
  )
}
