import { Link } from 'react-router-dom'
import { Trash2, ShoppingBag, ArrowRight } from 'lucide-react'
import { useCart } from '../context/CartContext'

const fmt = (n) => new Intl.NumberFormat('uz-UZ').format(n || 0) + " so'm"

export default function CartPage() {
  const { cart, updateItem, removeItem, clearCart } = useCart()

  if (!cart.items?.length) return (
    <div className="page">
      <div className="container">
        <div className="empty-state">
          <ShoppingBag size={48} color="var(--border)" />
          <h3>Savat bo'sh</h3>
          <p>Mahsulotlarni savatga qo'shing va xarid qiling</p>
          <Link to="/products" className="btn btn-gold" style={{ marginTop:24 }}>
            Xarid qilish <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  )

  const itemsTotal = cart.totalPrice || 0
  const shipping   = itemsTotal > 500000 ? 0 : 25000
  const total      = itemsTotal + shipping

  return (
    <div className="page">
      <div className="container">
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:40 }}>
          <div>
            <h1 className="page-title">Savat</h1>
            <p className="page-sub">{cart.items.length} ta mahsulot</p>
          </div>
          <button className="btn btn-danger" onClick={clearCart}>
            <Trash2 size={15} /> Tozalash
          </button>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 360px', gap:32, alignItems:'start' }}>

          {/* Savat elementlari */}
          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            {cart.items.map(item => (
              <div key={item._id} className="card fade-up" style={{ padding:'20px 24px', display:'flex', gap:20, alignItems:'center' }}>

                {/* Rasm */}
                <div style={{ width:80, height:80, borderRadius:10, overflow:'hidden', background:'var(--bg3)', flexShrink:0 }}>
                  {item.product?.images?.[0] ? (
                    <img src={item.product.images[0]} alt="" onError={e=>e.target.style.display='none'}
                      style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                  ) : (
                    <div style={{ height:'100%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.8rem' }}>🛍️</div>
                  )}
                </div>

                {/* Ma'lumot */}
                <div style={{ flex:1, minWidth:0 }}>
                  <Link to={`/products/${item.product?._id}`}>
                    <h4 style={{ fontFamily:'var(--serif)', fontSize:'1.05rem', marginBottom:4 }}>{item.product?.name || 'Mahsulot'}</h4>
                  </Link>
                  <p style={{ color:'var(--gold)', fontWeight:600 }}>{fmt(item.price)}</p>
                </div>

                {/* Miqdor */}
                <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                  <div style={{ display:'flex', alignItems:'center', background:'var(--bg3)', borderRadius:8, border:'1px solid var(--border)' }}>
                    <button onClick={() => updateItem(item._id, item.quantity-1)} style={{ padding:'6px 12px', background:'transparent', color:'var(--text)', fontSize:16 }}>−</button>
                    <span style={{ padding:'0 8px', minWidth:32, textAlign:'center', fontSize:14, fontWeight:600 }}>{item.quantity}</span>
                    <button onClick={() => updateItem(item._id, item.quantity+1)} style={{ padding:'6px 12px', background:'transparent', color:'var(--text)', fontSize:16 }}>+</button>
                  </div>
                  <button onClick={() => removeItem(item._id)}
                    style={{ padding:8, borderRadius:8, background:'rgba(224,85,85,0.1)', color:'var(--err)', transition:'background 0.2s' }}
                    onMouseEnter={e=>e.currentTarget.style.background='rgba(224,85,85,0.2)'}
                    onMouseLeave={e=>e.currentTarget.style.background='rgba(224,85,85,0.1)'}
                  ><Trash2 size={16} /></button>
                </div>

                {/* Jami */}
                <div style={{ minWidth:120, textAlign:'right' }}>
                  <p style={{ fontFamily:'var(--serif)', fontSize:'1.1rem', fontWeight:700 }}>
                    {fmt(item.price * item.quantity)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Xulosa */}
          <div className="card" style={{ padding:28, position:'sticky', top:88 }}>
            <h3 style={{ fontFamily:'var(--serif)', fontSize:'1.4rem', marginBottom:24 }}>Buyurtma xulosasi</h3>

            {[
              { label:'Mahsulotlar',      value: fmt(itemsTotal) },
              { label:'Yetkazib berish',  value: shipping === 0 ? '🎉 Bepul' : fmt(shipping) },
            ].map((r,i) => (
              <div key={i} style={{ display:'flex', justifyContent:'space-between', marginBottom:14, fontSize:14 }}>
                <span style={{ color:'var(--muted)' }}>{r.label}</span>
                <span style={{ color:'var(--text)' }}>{r.value}</span>
              </div>
            ))}

            <div className="divider" style={{ margin:'16px 0' }} />

            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:24 }}>
              <span style={{ fontWeight:600 }}>Jami</span>
              <span style={{ fontFamily:'var(--serif)', fontSize:'1.2rem', fontWeight:700, color:'var(--gold)' }}>{fmt(total)}</span>
            </div>

            {shipping === 0 && (
              <div style={{ background:'rgba(76,175,130,0.1)', border:'1px solid rgba(76,175,130,0.2)', borderRadius:8, padding:'10px 14px', marginBottom:16, fontSize:13, color:'var(--ok)' }}>
                ✓ 500 000 so'mdan yuqori — yetkazish bepul!
              </div>
            )}

            <Link to="/checkout" className="btn btn-gold" style={{ width:'100%', justifyContent:'center', padding:14, fontSize:15 }}>
              Buyurtma berish <ArrowRight size={16} />
            </Link>
            <Link to="/products" className="btn btn-ghost" style={{ width:'100%', justifyContent:'center', padding:12, marginTop:10, fontSize:14 }}>
              Xaridni davom ettirish
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
