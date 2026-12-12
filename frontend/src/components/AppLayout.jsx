import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  BellRing, Box, ChevronDown, CircleUserRound, LayoutDashboard, LogOut,
  Menu, PackagePlus, ShieldCheck, X,
} from 'lucide-react'
import { useAuth } from '../context/useAuth'

const links = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/products', label: 'My products', icon: Box },
  { to: '/reminders', label: 'Reminders', icon: BellRing },
]

export default function AppLayout() {
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()

  function signOut() {
    logout()
    navigate('/')
  }

  return (
    <div className="app-shell">
      {menuOpen && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <Link to="/dashboard" className="brand-lockup" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark"><ShieldCheck size={21} /></span>
          <span className="brand-name">Warranty<span>Vault</span></span>
          <button className="mobile-close" aria-label="Close menu" onClick={(event) => { event.preventDefault(); setMenuOpen(false) }}><X size={20} /></button>
        </Link>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `nav-link ${isActive ? 'nav-active' : ''}`} onClick={() => setMenuOpen(false)}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <div className="tip-icon"><ShieldCheck size={17} /></div>
            <strong>Your purchases, protected.</strong>
            <p>Keep every receipt and warranty in one safe place.</p>
            <Link to="/products/new" onClick={() => setMenuOpen(false)}>Add a product <span aria-hidden="true">→</span></Link>
          </div>
          <button className="account-link" onClick={() => { navigate('/profile'); setMenuOpen(false) }}>
            <span className="avatar">{user?.name?.slice(0, 1).toUpperCase() || 'U'}</span>
            <span className="account-copy"><strong>{user?.name}</strong><small>Personal account</small></span>
            <ChevronDown size={16} className="account-chevron" />
          </button>
          <button className="signout-link" onClick={signOut}><LogOut size={16} /> Sign out</button>
        </div>
      </aside>
      <main className="main-panel">
        <header className="topbar">
          <button className="menu-toggle" aria-label="Open menu" onClick={() => setMenuOpen(true)}><Menu size={21} /></button>
          <div className="topbar-breadcrumb">Your personal warranty space</div>
          <div className="topbar-actions">
            <Link to="/reminders" className="icon-button" aria-label="View reminders"><BellRing size={18} /></Link>
            <Link to="/profile" className="topbar-profile"><span className="avatar avatar-small">{user?.name?.slice(0, 1).toUpperCase() || 'U'}</span><span>{user?.name?.split(' ')[0]}</span><CircleUserRound size={16} /></Link>
            <Link className="button button-primary button-small topbar-add" to="/products/new"><PackagePlus size={16} /> Add product</Link>
          </div>
        </header>
        <div className="page-content"><Outlet /></div>
      </main>
    </div>
  )
}
