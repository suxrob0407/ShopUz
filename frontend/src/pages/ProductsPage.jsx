import { useState, useEffect, useCallback } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import api from '../api/api'
import ProductCard from '../components/ProductCard'

const CATEGORIES = ['Hammasi', 'Elektronika', 'Kiyim', 'Oziq-ovqat', 'Uy-ro\'zg\'or', 'Sport', 'Kitoblar']

export default function ProductsPage() {
  const [products,  setProducts]  = useState([])
  const [loading,   setLoading]   = useState(true)
  const [page,      setPage]      = useState(1)
  const [total,     setTotal]     = useState(0)
  const [pages,     setPages]     = useState(1)
  const [search,    setSearch]    = useState('')
  const [category,  setCategory]  = useState('')
  const [minPrice,  setMinPrice]  = useState('')
  const [maxPrice,  setMaxPrice]  = useState('')
  const [filterOpen,setFilterOpen]= useState(false)

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page, limit: 12 })
      if (search)   params.set('search',   search)
      if (category && category !== 'Hammasi') params.set('category', category)
      if (minPrice) params.set('minPrice', minPrice)
      if (maxPrice) params.set('maxPrice', maxPrice)

      const { data } = await api.get(`/products?${params}`)
      setProducts(data.products)
      setTotal(data.total)
      setPages(data.pages)
    } catch {}
    finally { setLoading(false) }
  }, [page, search, category, minPrice, maxPrice])

  useEffect(() => { fetchProducts() }, [fetchProducts])

  const resetFilters = () => {
    setSearch(''); setCategory(''); setMinPrice(''); setMaxPrice(''); setPage(1)
  }

  return (
    <div className="page">
      <div className="container">
        <div style={{ marginBottom: 40 }}>
          <h1 className="page-title">Mahsulotlar</h1>
          <p className="page-subtitle">{total} ta mahsulot topildi</p>
        </div>

        {/* ── Search + Filter bar ── */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 32, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 240, position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input className="input-field" placeholder="Mahsulot qidirish..."
              value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
              style={{ paddingLeft: 42 }}
            />
          </div>
          <button className="btn btn-ghost" onClick={() => setFilterOpen(!filterOpen)}>
            <SlidersHorizontal size={16} /> Filtrlar
          </button>
          {(search || category || minPrice || maxPrice) && (
            <button className="btn btn-outline" onClick={resetFilters}>
              <X size={16} /> Tozalash
            </button>
          )}
        </div>

        {/* ── Category chips ── */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
          {CATEGORIES.map(cat => (
            <button key={cat}
              onClick={() => { setCategory(cat === 'Hammasi' ? '' : cat); setPage(1) }}
              style={{
                padding: '7px 16px', borderRadius: 99, fontSize: 13, fontWeight: 500,
                border: '1px solid',
                borderColor: (category === cat || (cat === 'Hammasi' && !category)) ? 'var(--gold)' : 'var(--border)',
                background:  (category === cat || (cat === 'Hammasi' && !category)) ? 'rgba(201,168,76,0.1)' : 'transparent',
                color:       (category === cat || (cat === 'Hammasi' && !category)) ? 'var(--gold)' : 'var(--text-muted)',
                transition: 'all 0.2s',
              }}
            >{cat}</button>
          ))}
        </div>

        {/* ── Price filter panel ── */}
        {filterOpen && (
          <div className="card fade-up" style={{ padding: 24, marginBottom: 28 }}>
            <div className="form-row" style={{ maxWidth: 400 }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="label">Min narx ($)</label>
                <input className="input-field" type="number" placeholder="0" value={minPrice} onChange={e => { setMinPrice(e.target.value); setPage(1) }} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="label">Max narx ($)</label>
                <input className="input-field" type="number" placeholder="9999" value={maxPrice} onChange={e => { setMaxPrice(e.target.value); setPage(1) }} />
              </div>
            </div>
          </div>
        )}

        {/* ── Products Grid ── */}
        {loading ? (
          <div className="spinner" />
        ) : products.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: '3rem' }}>🔍</div>
            <h3>Mahsulot topilmadi</h3>
            <p>Boshqa so'rovni sinab ko'ring</p>
            <button className="btn btn-outline" style={{ marginTop: 20 }} onClick={resetFilters}>Filtlarni tozalash</button>
          </div>
        ) : (
          <div className="grid-4">
            {products.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        )}

        {/* ── Pagination ── */}
        {pages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 48 }}>
            <button className="btn btn-ghost" disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Oldingi</button>
            {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
              <button key={p}
                onClick={() => setPage(p)}
                style={{
                  padding: '8px 16px', borderRadius: 8, fontSize: 14,
                  background: p === page ? 'var(--gold)' : 'var(--bg3)',
                  color:      p === page ? '#0d0d0f'     : 'var(--text)',
                  fontWeight: p === page ? 700 : 400,
                  border: 'none', cursor: 'pointer',
                }}
              >{p}</button>
            ))}
            <button className="btn btn-ghost" disabled={page === pages} onClick={() => setPage(p => p + 1)}>Keyingi →</button>
          </div>
        )}
      </div>
    </div>
  )
}
