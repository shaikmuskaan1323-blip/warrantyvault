import { useEffect, useState } from 'react'
import { ArrowLeft, CalendarDays, Clipboard, ExternalLink, FileText, Pencil, ShieldCheck, ShoppingBag, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api, { getErrorMessage } from '../services/api'
import { StatusBadge } from '../components/StatusBadge'
import { warrantyStatus } from '../services/warranty'

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}

export default function ProductDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    api.get(`/products/${id}`)
      .then(({ data }) => setProduct(data.product))
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => setLoading(false))
  }, [id])

  async function removeProduct() {
    if (!window.confirm(`Delete "${product.productName}"? This can't be undone.`)) return
    setDeleting(true)
    setError('')
    try {
      await api.delete(`/products/${id}`)
      navigate('/products', { replace: true })
    } catch (requestError) {
      setError(getErrorMessage(requestError))
      setDeleting(false)
    }
  }

  if (loading) return <div className="screen-loader">Loading product…</div>
  if (error && !product) return <div className="detail-page"><Link to="/products" className="back-link"><ArrowLeft size={16} /> Back to products</Link><div className="alert alert-error">{error}</div></div>
  if (!product) return null

  const status = warrantyStatus(product.warrantyExpiryDate)
  const remaining = status.days < 0 ? `Expired ${Math.abs(status.days)} days ago` : status.days === 0 ? 'Expires today' : `${status.days} days of coverage left`

  return (
    <div className="detail-page">
      <Link to="/products" className="back-link"><ArrowLeft size={16} /> Back to products</Link>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      <section className="detail-hero card">
        <div className="detail-product-icon"><ShoppingBag size={25} /></div>
        <div className="detail-title"><div className="eyebrow">{product.category.toUpperCase()} · {product.brand.toUpperCase()}</div><h1>{product.productName}</h1><div className="detail-meta"><span><StatusBadge expiryDate={product.warrantyExpiryDate} /></span><span>Added {formatDate(product.createdAt)}</span></div></div>
        <div className="detail-actions"><Link to={`/products/${id}/edit`} className="button button-secondary"><Pencil size={16} /> Edit details</Link><button className="button button-danger-quiet" onClick={removeProduct} disabled={deleting}><Trash2 size={16} /> {deleting ? 'Deleting…' : 'Delete'}</button></div>
      </section>
      <div className={`coverage-banner coverage-${status.tone}`}><div className="coverage-icon"><ShieldCheck size={20} /></div><div><strong>{status.tone === 'active' ? 'Your warranty is in good shape.' : status.tone === 'soon' ? 'Your warranty is nearly up.' : 'This warranty has expired.'}</strong><p>{remaining}. Expiry date: {formatDate(product.warrantyExpiryDate)}.</p></div><CalendarDays size={20} className="coverage-calendar" /></div>
      <div className="detail-columns">
        <section className="card detail-card"><div className="detail-card-heading"><div><div className="eyebrow">THE PURCHASE</div><h2>Product details</h2></div><ShoppingBag size={18} /></div><dl className="detail-list"><div><dt>Product</dt><dd>{product.productName}</dd></div><div><dt>Brand</dt><dd>{product.brand}</dd></div><div><dt>Category</dt><dd>{product.category}</dd></div><div><dt>Serial number</dt><dd>{product.serialNumber || 'Not added'}</dd></div><div><dt>Purchase date</dt><dd>{formatDate(product.purchaseDate)}</dd></div><div><dt>Purchase price</dt><dd>{new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(product.purchasePrice)}</dd></div><div><dt>Seller</dt><dd>{product.sellerName || 'Not added'}</dd></div></dl></section>
        <section className="card detail-card"><div className="detail-card-heading"><div><div className="eyebrow">THE COVERAGE</div><h2>Warranty details</h2></div><ShieldCheck size={18} /></div><dl className="detail-list"><div><dt>Warranty starts</dt><dd>{formatDate(product.warrantyStartDate)}</dd></div><div><dt>Coverage duration</dt><dd>{product.warrantyDuration} months</dd></div><div><dt>Warranty expires</dt><dd className={status.tone === 'soon' ? 'expiry-highlight' : ''}>{formatDate(product.warrantyExpiryDate)}</dd></div></dl><div className="detail-receipt">{product.billUrl ? <><div className="receipt-icon"><FileText size={19} /></div><div><strong>Proof of purchase</strong><small>Your receipt is safely attached.</small></div><a href={product.billUrl} target="_blank" rel="noreferrer" aria-label="Open receipt"><ExternalLink size={17} /></a></> : <><div className="receipt-icon"><Clipboard size={19} /></div><div><strong>No receipt attached</strong><small>Add one to keep everything together.</small></div><Link to={`/products/${id}/edit`} aria-label="Add receipt"><Pencil size={16} /></Link></>}</div></section>
      </div>
      {product.notes && <section className="card notes-card"><div className="eyebrow">A NOTE TO YOUR FUTURE SELF</div><h2>Notes</h2><p>{product.notes}</p></section>}
    </div>
  )
}
