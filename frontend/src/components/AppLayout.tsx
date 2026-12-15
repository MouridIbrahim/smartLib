import { BookOpen, ChevronDown, LayoutDashboard, Library, LogOut, Menu, ReceiptText, ShieldCheck, Users, X } from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const admin = user?.role === 'ADMIN'

  const signOut = () => {
    logout()
    navigate('/login')
  }

  const links = admin
    ? [
        { to: '/admin', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/admin/books', label: 'Books', icon: Library },
        { to: '/admin/loans', label: 'Loans', icon: ReceiptText },
        { to: '/admin/users', label: 'Users', icon: Users },
      ]
    : [
        { to: '/', label: 'Home', icon: BookOpen },
        { to: '/catalogue', label: 'Catalogue', icon: Library },
        { to: '/loans', label: 'My Loans', icon: ReceiptText },
        { to: '/history', label: 'History', icon: ShieldCheck },
      ]

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="menu-button" aria-label="Toggle navigation" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X /> : <Menu />}
        </button>
        <NavLink className="brand" to={admin ? '/admin' : '/'}>
          <span className="brand-mark"><BookOpen size={20} /></span>
          <span>SmartLib</span>
        </NavLink>
        <nav className={menuOpen ? 'main-nav open' : 'main-nav'} aria-label="Main navigation">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/' || to === '/admin'} onClick={() => setMenuOpen(false)}>
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="account">
          <div className="account-name">
            <strong>{user?.name}</strong>
            <small>{admin ? 'Administrator' : 'Member'}</small>
          </div>
          <ChevronDown size={16} />
          <button className="icon-button" aria-label="Sign out" onClick={signOut}><LogOut size={17} /></button>
        </div>
      </header>
      <main className="main-content"><Outlet /></main>
    </div>
  )
}
