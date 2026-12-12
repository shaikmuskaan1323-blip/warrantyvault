import { useState } from 'react'
import { Check, LoaderCircle, Save, ShieldCheck, UserRound } from 'lucide-react'
import { useAuth } from '../context/useAuth'
import api, { getErrorMessage } from '../services/api'

export default function Profile() {
  const { user, setUser } = useAuth()
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '' })
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setSaved(false)
    try {
      const { data } = await api.patch('/auth/profile', form)
      setUser(data.user)
      setForm({ name: data.user.name, email: data.user.email })
      setSaved(true)
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="profile-page">
      <div className="page-heading"><div><div className="eyebrow">YOUR SPACE, YOUR DETAILS</div><h1>Profile</h1><p>Manage the details connected to your account.</p></div></div>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      <div className="profile-layout">
        <section className="card profile-card"><div className="profile-card-heading"><span className="profile-large-avatar">{user?.name?.slice(0, 1).toUpperCase()}<span className="avatar-edit"><UserRound size={14} /></span></span><div><h2>{user?.name}</h2><p>{user?.email}</p></div></div><div className="profile-divider" /><form className="profile-form" onSubmit={submit}><div className="eyebrow">ACCOUNT INFORMATION</div><label className="field">Full name<input required minLength="2" maxLength="80" autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label><label className="field">Email address<input required type="email" maxLength="254" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label><div className="profile-save-row">{saved && <span className="saved-message"><Check size={15} /> Changes saved</span>}<button className="button button-primary" disabled={busy}>{busy ? <LoaderCircle size={16} className="spin" /> : <Save size={16} />}{busy ? 'Saving…' : 'Save changes'}</button></div></form></section>
        <aside className="profile-aside"><div className="profile-security"><span><ShieldCheck size={19} /></span><h3>Your account is yours.</h3><p>Your saved products and purchase records are only accessible to your account.</p></div><div className="profile-note"><div className="eyebrow">A QUICK NOTE</div><p>For your security, password changes are not currently available from this page. Contact your project administrator if you need help accessing your account.</p></div></aside>
      </div>
    </div>
  )
}
