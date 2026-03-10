import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ShoppingCart, ArrowLeft, Star, Package, Truck, Shield } from 'lucide-react'
import api from '../api/api'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const fmt = (n) => new Intl.NumberFormat('uz-UZ').format(n || 0) + " so'm"

export default function ProductDetailPage() {
  const { id } = useParams()
  const { addToCart, loading: cartLoading } = useCart()
  const { user } = useAuth()

  const [product,    setProduct]    = useState(null)
  const [loading,    setLoading]    = useState(true)
  const [qty,        setQty]        = useState(1)
  const [imgIdx,     setImgIdx]     = useState(0)
  const [imgErrors,  setImgErrors]  = useState({})
  const [review,     setReview]     = useState({ rating:5, comment:'' })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    api.get(`/products/${id}`)
      .then(r => setProduct(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [id])

  const submitReview = async () => {
    if (!review.comment.trim()) return toast.error('Izoh yozing')
    setSubmitting(true)
    try {
      await api.post(`/products/${id}/reviews`, review)
      toast.success("Sharh qo'shildi!")
      const { data } = await api.get(`/products/${id}`)
      setProduct(data)
      setReview({ rating:5, comment:'' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Xato')
    } finally { setSubmitting(false) }
  }

  if (loading) return <div className="spinner" style={{ marginTop:120 }} />
  if (!product) return (
    <div className="page"><div className="container empty-state">
      <h3>Mahsulot topilmadi</h3>
      <Link to="/products" className="btn btn-gold" style={{ marginTop:20 }}>Orqaga</Link>
    </div></div>
  )

  const stars = Math.round(product.rating || 0)
  const hasValidImg = (i) => product.images?.[i] && !imgErrors[i]

  return (
    <div className="page">
      <div className="container">
        <Link to="/products" style={{ display:'inline-flex', alignItems:'center', gap:8, color:'var(--muted)', fontSize:14, marginBottom:32 }}>
          <ArrowLeft size={16} /> Mahsulotlarga qaytish
        </Link>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:48, marginBottom:64 }}>

          {/* Rasmlar */}
          <div>
            <div style={{ height:420, borderRadius:16, overflow:'hidden', background:'var(--bg2)', border:'1px solid var(--border)', marginBottom:12, display:'flex', alignItems:'center', justifyContent:'center' }}>
              {hasValidImg(imgIdx) ? (
                <img src={product.images[imgIdx]} alt={product.name}
                  onError={() => setImgErrors(e => ({...e, [imgIdx]: true}))}
                  style={{ width:'100%', height:'100%', objectFit:'cover' }} />
              ) : (
                <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:12, opacity:0.5 }}>
                  <span style={{ fontSize:'6rem' }}>🛍️</span>
                  <span style={{ fontSize:13, color:'var(--muted)' }}>Rasm mavjud emas</span>
                </div>
              )}
            </div>
            {product.images?.length > 1 && (
              <div style={{ display:'flex', gap:8 }}>
                {product.images.map((img, i) => (
                  <div key={i} onClick={() => setImgIdx(i)} style={{
                    width:72, height:72, borderRadius:8, overflow:'hidden', cursor:'pointer',
                    border:`2px solid ${i===imgIdx ? 'var(--gold)' : 'var(--border)'}`,
                    background:'var(--bg3)', display:'flex', alignItems:'center', justifyContent:'center',
                  }}>
                    {!imgErrors[i] ? (
                      <img src={img} alt="" onError={() => setImgErrors(e => ({...e,[i]:true}))}
                        style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                    ) : <span style={{ fontSize:'1.5rem' }}>🛍️</span>}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Ma'lumot */}
          <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
            <div>
              <span className="badge badge-gold" style={{ marginBottom:12 }}>{product.category}</span>
              <h1 style={{ fontFamily:'var(--serif)', fontSize:'2rem', fontWeight:600, lineHeight:1.2, marginBottom:8 }}>{product.name}</h1>
              {product.brand && <p style={{ color:'var(--muted)', fontSize:14 }}>Brend: <strong style={{ color:'var(--text)' }}>{product.brand}</strong></p>}
            </div>

            {product.numReviews > 0 && (
              <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                <div style={{ display:'flex', gap:3 }}>
                  {[1,2,3,4,5].map(i => <Star key={i} size={18} fill={i<=stars?'var(--gold)':'none'} color={i<=stars?'var(--gold)':'var(--border)'} />)}
                </div>
                <span style={{ color:'var(--muted)', fontSize:14 }}>{product.rating?.toFixed(1)} ({product.numReviews} sharh)</span>
              </div>
            )}

            <div style={{ background:'var(--bg3)', borderRadius:12, padding:'20px 24px', border:'1px solid var(--border)' }}>
              <div style={{ fontFamily:'var(--serif)', fontSize:'2.2rem', fontWeight:700, color:'var(--gold)', marginBottom:4 }}>
                {fmt(product.price)}
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                <Package size={16} color="var(--muted)" />
                <span style={{ fontSize:14, color: product.stock > 0 ? 'var(--ok)' : 'var(--err)' }}>
                  {product.stock > 0 ? `${product.stock} ta mavjud` : "Omborda yo'q"}
                </span>
              </div>
            </div>

            {product.stock > 0 && (
              <div style={{ display:'flex', gap:12, alignItems:'center' }}>
                <div style={{ display:'flex', alignItems:'center', background:'var(--bg3)', borderRadius:10, border:'1px solid var(--border)' }}>
                  <button onClick={() => setQty(q => Math.max(1,q-1))} style={{ padding:'10px 16px', background:'transparent', color:'var(--text)', fontSize:18 }}>−</button>
                  <span style={{ padding:'0 8px', minWidth:36, textAlign:'center', fontWeight:600 }}>{qty}</span>
                  <button onClick={() => setQty(q => Math.min(product.stock,q+1))} style={{ padding:'10px 16px', background:'transparent', color:'var(--text)', fontSize:18 }}>+</button>
                </div>
                <button className="btn btn-gold" style={{ flex:1, justifyContent:'center', padding:'12px 24px' }}
                  onClick={() => addToCart(product._id, qty)} disabled={cartLoading}>
                  <ShoppingCart size={18} /> Savatga qo'shish
                </button>
              </div>
            )}

            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
              {[
                { icon:<Truck size={16}/>, text:'Tez yetkazib berish' },
                { icon:<Shield size={16}/>, text:'30 kun qaytarish' },
              ].map((g,i) => (
                <div key={i} style={{ display:'flex', alignItems:'center', gap:10, padding:'12px 16px', borderRadius:10, background:'var(--bg3)', border:'1px solid var(--border)', fontSize:13, color:'var(--muted)' }}>
                  <span style={{ color:'var(--gold)' }}>{g.icon}</span> {g.text}
                </div>
              ))}
            </div>

            <div>
              <p style={{ fontSize:12, fontWeight:600, textTransform:'uppercase', letterSpacing:'0.08em', color:'var(--muted)', marginBottom:8 }}>Tavsif</p>
              <p style={{ color:'var(--muted)', lineHeight:1.7 }}>{product.description}</p>
            </div>
          </div>
        </div>

        {/* Sharhlar */}
        <div>
          <h2 className="page-title" style={{ fontSize:'1.8rem', marginBottom:28 }}>Sharhlar</h2>

          {product.reviews?.length > 0 ? (
            <div style={{ display:'flex', flexDirection:'column', gap:14, marginBottom:40 }}>
              {product.reviews.map((r, i) => (
                <div key={i} className="card" style={{ padding:'20px 24px' }}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:10 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                      <div style={{ width:36, height:36, borderRadius:'50%', background:'var(--bg3)', border:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'var(--serif)', fontWeight:600 }}>{r.name[0]}</div>
                      <span style={{ fontWeight:600 }}>{r.name}</span>
                    </div>
                    <div style={{ display:'flex', gap:2 }}>
                      {[1,2,3,4,5].map(s => <Star key={s} size={14} fill={s<=r.rating?'var(--gold)':'none'} color={s<=r.rating?'var(--gold)':'var(--border)'} />)}
                    </div>
                  </div>
                  <p style={{ color:'var(--muted)', fontSize:14 }}>{r.comment}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state" style={{ padding:'32px 24px' }}>
              <p>Hali sharh yo'q. Birinchi bo'lib sharh qoldiring!</p>
            </div>
          )}

          {user && (
            <div className="card" style={{ padding:28, maxWidth:520 }}>
              <h3 style={{ fontFamily:'var(--serif)', fontSize:'1.3rem', marginBottom:20 }}>Sharh qoldirish</h3>
              <div className="form-group">
                <label className="label">Baho</label>
                <div style={{ display:'flex', gap:6 }}>
                  {[1,2,3,4,5].map(s => (
                    <button key={s} onClick={() => setReview(r => ({...r,rating:s}))} style={{ background:'transparent', padding:4 }}>
                      <Star size={24} fill={s<=review.rating?'var(--gold)':'none'} color={s<=review.rating?'var(--gold)':'var(--border)'} />
                    </button>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label className="label">Izoh</label>
                <textarea className="input-field" rows={4} placeholder="Mahsulot haqida fikringizni yozing..."
                  value={review.comment} onChange={e => setReview(r => ({...r,comment:e.target.value}))}
                  style={{ resize:'vertical' }} />
              </div>
              <button className="btn btn-gold" onClick={submitReview} disabled={submitting}>
                {submitting ? 'Yuborilmoqda...' : 'Sharh yuborish'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
