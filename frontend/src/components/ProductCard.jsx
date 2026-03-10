import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingCart, Star } from 'lucide-react'
import { useCart } from '../context/CartContext'

// Narxni so'mda chiroyli ko'rsatish: 12000000 → "12 000 000 so'm"
const formatPrice = (price) => {
  if (!price && price !== 0) return '—'
  return new Intl.NumberFormat('uz-UZ').format(price) + " so'm"
}

// Rasm yuklanmasa placeholder
const PLACEHOLDER = (name = '') => {
  const icons = { telefon:'📱', noutbuk:'💻', planshet:'📱', soat:'⌚', quloq:'🎧', aksessuar:'🎒', kiyim:'👕', oziq:'🍎', sport:'⚽', kitob:'📚' }
  const key = Object.keys(icons).find(k => name.toLowerCase().includes(k))
  return icons[key] || '🛍️'
}

export default function ProductCard({ product }) {
  const { addToCart, loading } = useCart()
  const [imgError, setImgError] = useState(false)
  const stars = Math.round(product.rating || 0)
  const icon  = PLACEHOLDER(product.name + ' ' + (product.category || ''))

  return (
    <div
      className="card fade-up"
      style={{ overflow:'hidden', transition:'transform 0.25s, box-shadow 0.25s', cursor:'pointer' }}
      onMouseEnter={e => { e.currentTarget.style.transform='translateY(-4px)'; e.currentTarget.style.boxShadow='0 16px 40px rgba(0,0,0,0.5)' }}
      onMouseLeave={e => { e.currentTarget.style.transform='translateY(0)';    e.currentTarget.style.boxShadow='none' }}
    >
      {/* ── Rasm ── */}
      <Link to={`/products/${product._id}`}>
        <div style={{ height:220, overflow:'hidden', background:'linear-gradient(135deg,#1c1c21,#141417)', position:'relative', display:'flex', alignItems:'center', justifyContent:'center' }}>

          {product.images?.[0] && !imgError ? (
            <img
              src={product.images[0]}
              alt={product.name}
              onError={() => setImgError(true)}
              style={{ width:'100%', height:'100%', objectFit:'cover', transition:'transform 0.4s' }}
              onMouseEnter={e => e.target.style.transform='scale(1.05)'}
              onMouseLeave={e => e.target.style.transform='scale(1)'}
            />
          ) : (
            /* Rasm yo'q yoki xato — chiroyli placeholder */
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:10, opacity:0.6 }}>
              <span style={{ fontSize:'4rem', lineHeight:1 }}>{icon}</span>
              <span style={{ fontSize:11, color:'var(--muted)', textTransform:'uppercase', letterSpacing:'0.08em' }}>
                {product.category || 'Mahsulot'}
              </span>
            </div>
          )}

          {/* Kategoriya badge */}
          <span style={{
            position:'absolute', top:12, left:12,
            background:'rgba(13,13,15,0.85)', backdropFilter:'blur(8px)',
            border:'1px solid var(--border)', borderRadius:6,
            padding:'4px 10px', fontSize:10, fontWeight:600,
            color:'var(--muted)', letterSpacing:'0.06em', textTransform:'uppercase',
          }}>{product.category}</span>

          {/* Tugadi badge */}
          {product.stock === 0 && (
            <span style={{
              position:'absolute', top:12, right:12,
              background:'rgba(224,85,85,0.88)', borderRadius:6,
              padding:'4px 10px', fontSize:11, fontWeight:600, color:'#fff',
            }}>Tugadi</span>
          )}
        </div>
      </Link>

      {/* ── Ma'lumot ── */}
      <div style={{ padding:'16px 20px 20px' }}>
        <Link to={`/products/${product._id}`}>
          <h3
            style={{ fontFamily:'var(--serif)', fontSize:'1.05rem', fontWeight:600, marginBottom:6, lineHeight:1.3, transition:'color 0.2s' }}
            onMouseEnter={e => e.target.style.color='var(--gold)'}
            onMouseLeave={e => e.target.style.color='var(--text)'}
          >{product.name}</h3>
        </Link>

        {/* Yulduzlar */}
        {product.numReviews > 0 && (
          <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:10 }}>
            <div style={{ display:'flex', gap:2 }}>
              {[1,2,3,4,5].map(i => (
                <Star key={i} size={12} fill={i<=stars?'var(--gold)':'none'} color={i<=stars?'var(--gold)':'var(--border)'} />
              ))}
            </div>
            <span style={{ fontSize:11, color:'var(--muted)' }}>({product.numReviews})</span>
          </div>
        )}

        {/* Narx + Tugma */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:8, marginTop:10 }}>
          <span style={{ fontFamily:'var(--serif)', fontSize:'1.15rem', fontWeight:700, color:'var(--gold)', lineHeight:1.2 }}>
            {formatPrice(product.price)}
          </span>
          <button
            className="btn btn-gold"
            style={{ padding:'8px 14px', fontSize:12, flexShrink:0, whiteSpace:'nowrap' }}
            onClick={() => addToCart(product._id)}
            disabled={loading || product.stock === 0}
          >
            <ShoppingCart size={14} />
            {product.stock === 0 ? "Yo'q" : "Qo'sh"}
          </button>
        </div>
      </div>
    </div>
  )
}
