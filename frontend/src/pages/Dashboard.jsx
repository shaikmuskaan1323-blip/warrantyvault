import { useEffect, useState } from 'react'
import { ArrowDownRight, ArrowRight, ArrowUpRight, Box, CalendarClock, CircleCheck, Clock3, PackagePlus, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import api, { getErrorMessage } from '../services/api'
import { StatusBadge } from '../components/StatusBadge'
import { daysUntil, warrantyStatus } from '../services/warranty'

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}

function formatPrice(value) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value || 0)
}

export default function Dashboard() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/products')
      .then(({ data }) => setProducts(data.products))
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => setLoading(false))
  }, [])

  const expiring = products.filter((product) => warrantyStatus(product.warrantyExpiryDate).tone === 'soon')
  const expired = products.filter((product) => warrantyStatus(product.warrantyExpiryDate).tone === 'expired')
  const active = products.length - expired.length
  const recent = [...products].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5)
  const upcoming = [...expiring].sort((a, b) => new Date(a.warrantyExpiryDate) - new Date(b.warrantyExpiryDate)).slice(0, 3)

  return (
    <div className="dashboard-page">
      <div className="dashboard-welcome">
        <div><div className="eyebrow">YOUR PERSONAL WARRANTY SPACE</div><h1>Good to have you here.</h1><p>Here’s the latest on the things you’ve got covered.</p></div>
        <Link className="button button-primary" to="/products/new"><PackagePlus size={17} /> Add a product</Link>
      </div>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      <div className="stat-grid">
        <article className="stat-card stat-navy"><div className="stat-top"><span>Total products</span><span className="stat-icon"><Box size={18} /></span></div><div className="stat-number">{loading ? '—' : products.length}</div><div className="stat-bottom"><span>In your personal vault</span><ArrowUpRight size={15} /></div></article>
        <article className="stat-card"><div className="stat-top"><span>Active warranties</span><span className="stat-icon icon-mint"><ShieldCheck size={18} /></span></div><div className="stat-number">{loading ? '—' : active}</div><div className="stat-bottom"><span>Including those expiring soon</span><CircleCheck size={15} className="muted-green" /></div></article>
        <article className="stat-card"><div className="stat-top"><span>Expiring soon</span><span className="stat-icon icon-amber"><Clock3 size={18} /></span></div><div className="stat-number">{loading ? '—' : expiring.length}</div><div className="stat-bottom"><span>Within the next 30 days</span><ArrowDownRight size={15} className="amber-text" /></div></article>
        <article className="stat-card"><div className="stat-top"><span>Expired</span><span className="stat-icon icon-rose"><CalendarClock size={18} /></span></div><div className="stat-number">{loading ? '—' : expired.length}</div><div className="stat-bottom"><span>Past the coverage date</span><span className="stat-dot" /></div></article>
      </div>
      <div className="dashboard-columns">
        <section className="card recent-card">
          <div className="section-heading"><div><div className="eyebrow">YOUR COLLECTION</div><h2>Recently added</h2></div><Link className="text-link" to="/products">View all <ArrowRight size={16} /></Link></div>
          {loading ? <div className="table-loading">Loading your products…</div> : recent.length ? (
            <div className="table-scroll"><table className="product-table"><thead><tr><th>PRODUCT</th><th>PRICE</th><th>EXPIRES</th><th>STATUS</th><th /></tr></thead><tbody>
              {recent.map((product) => <tr key={product._id}><td><Link to={`/products/${product._id}`} className="product-cell"><span className="product-thumbnail"><Box size={17} /></span><span><strong>{product.productName}</strong><small>{product.brand} · {product.category}</small></span></Link></td><td>{formatPrice(product.purchasePrice)}</td><td>{formatDate(product.warrantyExpiryDate)}</td><td><StatusBadge expiryDate={product.warrantyExpiryDate} /></td><td><Link className="row-arrow" to={`/products/${product._id}`} aria-label={`View ${product.productName}`}><ArrowRight size={16} /></Link></td></tr>)}
            </tbody></table></div>
          ) : <div className="empty-state"><span className="empty-icon"><Box size={22} /></span><h3>Your vault is ready.</h3><p>Add your first product and keep its warranty close by.</p><Link className="button button-primary button-small" to="/products/new"><PackagePlus size={15} /> Add your first product</Link></div>}
        </section>
        <aside className="card reminders-card">
          <div className="section-heading"><div><div className="eyebrow">A GENTLE HEADS-UP</div><h2>Coming up</h2></div><Link to="/reminders" className="round-arrow" aria-label="All reminders"><ArrowRight size={16} /></Link></div>
          {upcoming.length ? <div className="upcoming-list">{upcoming.map((product) => {
            const days = daysUntil(product.warrantyExpiryDate)
            return <Link to={`/products/${product._id}`} className="upcoming-item" key={product._id}><span className="upcoming-date"><strong>{new Date(product.warrantyExpiryDate).getDate()}</strong><small>{new Date(product.warrantyExpiryDate).toLocaleDateString(undefined, { month: 'short' })}</small></span><span className="upcoming-copy"><strong>{product.productName}</strong><small>{days === 0 ? 'Expires today' : `${days} days remaining`}</small></span><ArrowRight size={15} /></Link>
          })}</div> : <div className="no-reminders"><span className="no-reminders-icon"><CalendarClock size={21} /></span><strong>{loading ? 'Checking your dates…' : 'Nothing urgent on the horizon.'}</strong><p>{loading ? '' : expiring.length ? 'All caught up for now.' : 'We’ll let you know when something is coming up.'}</p></div>}
          <Link to="/reminders" className="reminder-footer">See all reminders <ArrowRight size={15} /></Link>
        </aside>
      </div>
      {products.length > 0 && <div className="dashboard-footnote"><ShieldCheck size={15} /> Your coverage dates are calculated from each warranty start date and duration.</div>}
    </div>
  )
}
