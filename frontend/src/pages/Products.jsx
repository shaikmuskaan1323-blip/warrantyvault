import { useEffect, useState } from 'react'
import { ArrowDownWideNarrow, ArrowRight, Box, Filter, PackagePlus, Search, X } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import api, { getErrorMessage } from '../services/api'
import { StatusBadge } from '../components/StatusBadge'

const categories = ['Electronics', 'Home appliances', 'Computers', 'Mobile phones', 'Furniture', 'Fashion', 'Sports & outdoors', 'Other']

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const search = searchParams.get('search') || ''
  const category = searchParams.get('category') || ''
  const status = searchParams.get('status') || ''
  const sort = searchParams.get('sort') || ''

  useEffect(() => {
    const timer = setTimeout(() => {
      api.get('/products', { params: { search, category, status, sort } })
        .then(({ data }) => { setProducts(data.products); setError('') })
        .catch((requestError) => setError(getErrorMessage(requestError)))
        .finally(() => setLoading(false))
    }, search ? 220 : 0)
    return () => clearTimeout(timer)
  }, [search, category, status, sort])

  function updateParam(key, value) {
    setLoading(true)
    const params = new URLSearchParams(searchParams)
    if (value) params.set(key, value)
    else params.delete(key)
    setSearchParams(params, { replace: true })
  }

  function clearFilters() {
    setLoading(true)
    setSearchParams({}, { replace: true })
  }

  const hasFilters = Boolean(search || category || status || sort)

  return (
    <div className="products-page">
      <div className="page-heading">
        <div><div className="eyebrow">YOUR PERSONAL COLLECTION</div><h1>My products</h1><p>Everything you own, with the details that matter.</p></div>
        <Link className="button button-primary" to="/products/new"><PackagePlus size={17} /> Add a product</Link>
      </div>
      <section className="card products-panel">
        <div className="filter-toolbar">
          <label className="search-field"><Search size={17} /><input value={search} onChange={(event) => updateParam('search', event.target.value)} placeholder="Search products or brands…" aria-label="Search products or brands" />{search && <button aria-label="Clear search" onClick={() => updateParam('search', '')}><X size={15} /></button>}</label>
          <div className="filter-controls"><label className="select-filter"><Filter size={15} /><select aria-label="Filter by category" value={category} onChange={(event) => updateParam('category', event.target.value)}><option value="">All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></label><select className="plain-filter" aria-label="Filter by warranty status" value={status} onChange={(event) => updateParam('status', event.target.value)}><option value="">All warranties</option><option value="active">Active</option><option value="expiring">Expiring soon</option><option value="expired">Expired</option></select><label className="sort-filter"><ArrowDownWideNarrow size={15} /><select aria-label="Sort by expiry date" value={sort} onChange={(event) => updateParam('sort', event.target.value)}><option value="">Recently added</option><option value="soonest">Expiry: soonest</option><option value="latest">Expiry: latest</option></select></label></div>
        </div>
        {hasFilters && <div className="filter-summary"><span><Filter size={14} /> Filters applied</span><button onClick={clearFilters}>Clear filters <X size={13} /></button></div>}
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        {loading ? <div className="table-loading">Finding your products…</div> : products.length ? (
          <div className="table-scroll"><table className="product-table all-products-table"><thead><tr><th>PRODUCT</th><th>ADDED</th><th>PRICE</th><th>WARRANTY EXPIRES</th><th>STATUS</th><th /></tr></thead><tbody>
            {products.map((product) => <tr key={product._id}><td><Link to={`/products/${product._id}`} className="product-cell"><span className="product-thumbnail"><Box size={17} /></span><span><strong>{product.productName}</strong><small>{product.brand} · {product.category}</small></span></Link></td><td>{formatDate(product.createdAt)}</td><td>{new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(product.purchasePrice)}</td><td>{formatDate(product.warrantyExpiryDate)}</td><td><StatusBadge expiryDate={product.warrantyExpiryDate} /></td><td><Link className="row-arrow" to={`/products/${product._id}`} aria-label={`View ${product.productName}`}><ArrowRight size={16} /></Link></td></tr>)}
          </tbody></table></div>
        ) : <div className="empty-state"><span className="empty-icon"><Box size={22} /></span><h3>{hasFilters ? 'No matching products.' : 'Your collection starts here.'}</h3><p>{hasFilters ? 'Try adjusting your search or clearing the filters.' : 'Add a product to keep its warranty and receipt close by.'}</p>{hasFilters ? <button className="button button-quiet" onClick={clearFilters}>Clear filters</button> : <Link className="button button-primary button-small" to="/products/new"><PackagePlus size={15} /> Add your first product</Link>}</div>}
        <div className="products-panel-footer"><span>{loading ? ' ' : `${products.length} ${products.length === 1 ? 'product' : 'products'} shown`}</span><span><ShieldCheckIcon /> Your details are private to your account.</span></div>
      </section>
    </div>
  )
}

function ShieldCheckIcon() {
  return <span aria-hidden="true" className="tiny-shield">✦</span>
}
