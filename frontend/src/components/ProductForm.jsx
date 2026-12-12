import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, FileUp, LoaderCircle, Save } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api, { getErrorMessage } from '../services/api'

const blankProduct = {
  productName: '', brand: '', category: '', purchaseDate: '', purchasePrice: '',
  warrantyStartDate: '', warrantyDuration: '12', sellerName: '', serialNumber: '', notes: '',
}
const categories = ['Electronics', 'Home appliances', 'Computers', 'Mobile phones', 'Furniture', 'Fashion', 'Sports & outdoors', 'Other']

function expiryFor(start, duration) {
  if (!start || !duration) return ''
  const date = new Date(`${start}T00:00:00`)
  const day = date.getDate()
  date.setDate(1)
  date.setMonth(date.getMonth() + Number(duration))
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  date.setDate(Math.min(day, lastDay))
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function ProductForm() {
  const { id } = useParams()
  const editing = Boolean(id)
  const navigate = useNavigate()
  const [form, setForm] = useState(blankProduct)
  const [bill, setBill] = useState(null)
  const [existingBill, setExistingBill] = useState('')
  const [loading, setLoading] = useState(editing)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const expiry = useMemo(() => expiryFor(form.warrantyStartDate, form.warrantyDuration), [form.warrantyStartDate, form.warrantyDuration])

  useEffect(() => {
    if (!editing) return
    api.get(`/products/${id}`)
      .then(({ data }) => {
        const product = data.product
        setForm({
          productName: product.productName || '',
          brand: product.brand || '',
          category: product.category || '',
          purchaseDate: product.purchaseDate?.slice(0, 10) || '',
          purchasePrice: String(product.purchasePrice ?? ''),
          warrantyStartDate: product.warrantyStartDate?.slice(0, 10) || '',
          warrantyDuration: String(product.warrantyDuration || 12),
          sellerName: product.sellerName || '',
          serialNumber: product.serialNumber || '',
          notes: product.notes || '',
        })
        setExistingBill(product.billUrl || '')
      })
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => setLoading(false))
  }, [editing, id])

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function submit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      let payload = form
      if (bill) {
        payload = new FormData()
        Object.entries(form).forEach(([key, value]) => payload.append(key, value))
        payload.append('bill', bill)
      }
      const request = editing ? api.put(`/products/${id}`, payload) : api.post('/products', payload)
      const { data } = await request
      navigate(`/products/${data.product._id}`, { replace: true })
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="screen-loader">Loading product…</div>

  return (
    <div className="form-page">
      <Link to={editing ? `/products/${id}` : '/products'} className="back-link"><ArrowLeft size={16} /> {editing ? 'Back to product' : 'Back to products'}</Link>
      <div className="page-heading form-heading">
        <div><div className="eyebrow">{editing ? 'KEEP IT UP TO DATE' : 'GROW YOUR COLLECTION'}</div><h1>{editing ? 'Edit product' : 'Add a product'}</h1><p>All the details you need, ready whenever you need them.</p></div>
      </div>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      <form className="product-form card" onSubmit={submit}>
        <section className="form-section">
          <div className="form-section-title"><span className="section-number">01</span><div><h2>Product details</h2><p>Tell us what you bought.</p></div></div>
          <div className="form-grid">
            <label className="field field-wide">Product name <span className="required">*</span><input name="productName" value={form.productName} onChange={updateField} placeholder="e.g. Wireless headphones" required maxLength="120" /></label>
            <label className="field">Brand <span className="required">*</span><input name="brand" value={form.brand} onChange={updateField} placeholder="e.g. Sony" required maxLength="80" /></label>
            <label className="field">Category <span className="required">*</span><select name="category" value={form.category} onChange={updateField} required><option value="" disabled>Select a category</option>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
            <label className="field">Serial number<input name="serialNumber" value={form.serialNumber} onChange={updateField} placeholder="Optional" maxLength="120" /></label>
          </div>
        </section>
        <section className="form-section">
          <div className="form-section-title"><span className="section-number">02</span><div><h2>Purchase & warranty</h2><p>Your coverage details, calculated for you.</p></div></div>
          <div className="form-grid">
            <label className="field">Purchase date <span className="required">*</span><input name="purchaseDate" type="date" value={form.purchaseDate} onChange={updateField} required /></label>
            <label className="field">Purchase price <span className="required">*</span><div className="input-prefix"><span>$</span><input name="purchasePrice" type="number" min="0" step="0.01" value={form.purchasePrice} onChange={updateField} placeholder="0.00" required /></div></label>
            <label className="field">Warranty start date <span className="required">*</span><input name="warrantyStartDate" type="date" value={form.warrantyStartDate} onChange={updateField} required /></label>
            <label className="field">Warranty duration <span className="required">*</span><div className="input-suffix"><input name="warrantyDuration" type="number" min="1" max="600" value={form.warrantyDuration} onChange={updateField} required /><span>months</span></div></label>
            <div className="expiry-preview form-grid-wide"><div className="expiry-preview-icon">✦</div><div><small>WARRANTY EXPIRY DATE</small><strong>{expiry || 'Enter a start date and duration'}</strong></div><span>Calculated automatically</span></div>
            <label className="field form-grid-wide">Seller name<input name="sellerName" value={form.sellerName} onChange={updateField} placeholder="Store or website where you purchased it" maxLength="120" /></label>
          </div>
        </section>
        <section className="form-section">
          <div className="form-section-title"><span className="section-number">03</span><div><h2>Receipt & notes</h2><p>Keep proof of purchase close at hand.</p></div></div>
          <label className="upload-zone">
            <FileUp size={21} />
            <span><strong>{bill?.name || (existingBill ? 'Receipt already attached' : 'Choose a receipt to upload')}</strong><small>{bill ? 'Ready to upload' : 'PDF or JPG, PNG, WEBP · max 8 MB'}</small></span>
            <span className="upload-action">{bill || existingBill ? 'Change file' : 'Browse files'}</span>
            <input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={(event) => setBill(event.target.files?.[0] || null)} />
          </label>
          {existingBill && !bill && <a className="existing-file" href={existingBill} target="_blank" rel="noreferrer">View current receipt ↗</a>}
          <label className="field notes-field">Notes<textarea name="notes" rows="4" maxLength="2000" value={form.notes} onChange={updateField} placeholder="Anything worth remembering about this product…" /></label>
        </section>
        <div className="form-footer"><span><span className="required">*</span> Required fields</span><div><Link to={editing ? `/products/${id}` : '/products'} className="button button-quiet">Cancel</Link><button type="submit" className="button button-primary" disabled={saving}>{saving ? <LoaderCircle className="spin" size={17} /> : <Save size={17} />}{saving ? 'Saving…' : editing ? 'Save changes' : 'Save product'}</button></div></div>
      </form>
    </div>
  )
}
