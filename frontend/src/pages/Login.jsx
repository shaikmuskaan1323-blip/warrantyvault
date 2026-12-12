import { useState } from 'react'
import { ArrowLeft, ArrowRight, LoaderCircle, ShieldCheck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import api, { getErrorMessage } from '../services/api'
import { useAuth } from '../context/useAuth'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { authenticate } = useAuth()
  const navigate = useNavigate()

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const { data } = await api.post('/auth/login', form)
      authenticate(data)
      navigate('/dashboard', { replace: true })
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-page">
      <Link to="/" className="auth-back"><ArrowLeft size={16} /> Back home</Link>
      <div className="auth-card">
        <Link to="/" className="auth-brand"><span className="brand-mark"><ShieldCheck size={20} /></span><span>WarrantyVault</span></Link>
        <div className="auth-heading"><div className="eyebrow">GOOD TO HAVE YOU BACK</div><h1>Welcome back.</h1><p>Your purchases are right where you left them.</p></div>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        <form onSubmit={submit} className="auth-form">
          <label className="field">Email address<input type="email" autoComplete="email" required maxLength="254" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" /></label>
          <label className="field">Password<input type="password" autoComplete="current-password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Your password" /></label>
          <button className="button button-primary auth-submit" disabled={busy}>{busy ? <LoaderCircle size={17} className="spin" /> : null}{busy ? 'Signing in…' : 'Sign in'}{!busy && <ArrowRight size={17} />}</button>
        </form>
        <p className="auth-switch">New to WarrantyVault? <Link to="/register">Create an account</Link></p>
        <div className="auth-footnote"><ShieldCheck size={15} /> Your personal product details stay private.</div>
      </div>
    </main>
  )
}
