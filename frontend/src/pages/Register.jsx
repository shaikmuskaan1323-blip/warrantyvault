import { useState } from 'react'
import { ArrowLeft, ArrowRight, LoaderCircle, ShieldCheck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import api, { getErrorMessage } from '../services/api'
import { useAuth } from '../context/useAuth'

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { authenticate } = useAuth()
  const navigate = useNavigate()

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const { data } = await api.post('/auth/register', form)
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
        <div className="auth-heading"><div className="eyebrow">A MORE ORGANIZED KIND OF PEACE</div><h1>Make room for peace of mind.</h1><p>Your receipts, product details, and warranty dates — all in one place.</p></div>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        <form onSubmit={submit} className="auth-form">
          <label className="field">Your name<input autoComplete="name" required minLength="2" maxLength="80" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="How should we address you?" /></label>
          <label className="field">Email address<input type="email" autoComplete="email" required maxLength="254" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" /></label>
          <label className="field">Create a password<input type="password" autoComplete="new-password" required minLength="8" maxLength="128" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="At least 8 characters" /><small className="field-hint">Use at least 8 characters.</small></label>
          <button className="button button-primary auth-submit" disabled={busy}>{busy ? <LoaderCircle size={17} className="spin" /> : null}{busy ? 'Creating your account…' : 'Create my account'}{!busy && <ArrowRight size={17} />}</button>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
        <div className="auth-footnote"><ShieldCheck size={15} /> Your personal product details stay private.</div>
      </div>
    </main>
  )
}
