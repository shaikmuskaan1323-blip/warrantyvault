import { useEffect, useState } from 'react'
import { ArrowRight, BellRing, CalendarClock, CalendarDays, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import api, { getErrorMessage } from '../services/api'
import { daysUntil } from '../services/warranty'

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}

export default function Reminders() {
  const [reminders, setReminders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/products/reminders')
      .then(({ data }) => setReminders(data.reminders))
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="reminders-page">
      <div className="page-heading"><div><div className="eyebrow">A LITTLE NOTICE, RIGHT ON TIME</div><h1>Warranty reminders</h1><p>See what’s coming up, so you’re never caught off guard.</p></div></div>
      <div className="reminder-intro"><span className="reminder-intro-icon"><BellRing size={21} /></span><div><strong>Looking ahead, 30 days at a time.</strong><p>Products expiring within the next 30 days appear here, in order of their expiry date.</p></div><span className="reminder-window">NEXT 30 DAYS</span></div>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {loading ? <div className="card table-loading">Checking your upcoming dates…</div> : reminders.length ? <div className="reminder-timeline">{reminders.map((product) => {
        const days = daysUntil(product.warrantyExpiryDate)
        const urgency = days <= 7 ? 'timeline-urgent' : 'timeline-soon'
        return <article className="card timeline-item" key={product._id}><div className={`timeline-marker ${urgency}`}><CalendarDays size={18} /></div><div className="timeline-date"><span>{formatDate(product.warrantyExpiryDate)}</span><strong className={days <= 7 ? 'urgent-text' : ''}>{days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `${days} days`}</strong></div><div className="timeline-divider" /><div className="timeline-product"><div className="timeline-product-icon"><ShieldCheck size={18} /></div><div><h2>{product.productName}</h2><p>{product.brand} · {product.category}</p></div></div><div className="timeline-action"><span className={days <= 7 ? 'urgency-label urgency-high' : 'urgency-label'}>{days <= 7 ? 'Coming up soon' : 'Coming up'}</span><Link to={`/products/${product._id}`} aria-label={`View ${product.productName}`}><ArrowRight size={17} /></Link></div></article>
      })}</div> : <div className="card reminder-empty"><span className="empty-icon"><CalendarClock size={23} /></span><h2>{error ? 'We could not load your reminders.' : 'Nothing on the calendar just yet.'}</h2><p>{error ? 'Please try again in a moment.' : 'When a warranty is within 30 days of expiry, it will show up here. For now, you’re all caught up.'}</p><Link className="button button-secondary" to="/products">Look over my products <ArrowRight size={16} /></Link></div>}
    </div>
  )
}
