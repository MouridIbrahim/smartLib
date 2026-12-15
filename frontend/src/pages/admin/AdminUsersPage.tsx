import { useEffect, useState } from 'react'
import { adminApi } from '../../api/adminApi'
import { EmptyState, ErrorState, Spinner, StatusBadge } from '../../components/UI'
import type { ApiError, Page, User } from '../../types'

export default function AdminUsersPage() {
  const [result, setResult] = useState<Page<User> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)

  const load = async (page = 0) => {
    setLoading(true)
    setError(null)
    try { setResult(await adminApi.users(page, 20)) } catch (caught) { setError(caught as ApiError) } finally { setLoading(false) }
  }
  useEffect(() => { void load() }, [])

  return (
    <div className="page">
      <div className="page-heading"><div><p className="eyebrow">Community</p><h1>Registered users</h1></div></div>
      {loading ? <Spinner /> : <ErrorState error={error} onRetry={() => load()} />}
      {!loading && !error && (result?.content.length ? (
        <div className="table-card"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead><tbody>{result.content.map((user) => <tr key={user.id}><td><strong>{user.name}</strong></td><td>{user.email}</td><td><StatusBadge status={user.role} /></td><td>{new Date(user.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table></div>
      ) : <EmptyState title="No users found" text="Registered members will appear here." />)}
    </div>
  )
}
