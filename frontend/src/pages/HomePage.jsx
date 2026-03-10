import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Zap, Shield, Truck, Star } from 'lucide-react'
import api from '../api/api'
import ProductCard from '../components/ProductCard'

export default function HomePage() {
  const [featured, setFeatured] = useState([])
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    api.get('/products?limit=4')
      .then(r => setFeatured(r.data.products))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      {/* ── Hero ──────────────────────────────────────────── */}
      <section style={{
        position: 'relative', overflow: 'hidden',
        padding: '100px 0 80px', textAlign: 'center',
        background: 'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(201,168,76,0.12) 0%, transparent 60%)',
      }}>
        {/* Decorative circles */}
        <div style={{
          position: 'absolute', top: -80, right: -80,
          width: 400, height: 400, borderRadius: '50%',
          border: '1px solid rgba(201,168,76,0.08)',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', bottom: -40, left: -60,
          width: 300, height: 300, borderRadius: '50%',
          border: '1px solid rgba(201,168,76,0.05)',
          pointerEvents: 'none',
        }} />

        <div className="container">
          <div className="fade-up">
            <span className="badge badge-gold" style={{ marginBottom: 24 }}>✦ Premium O'zbekiston do'koni</span>
            <h1 style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(2.8rem, 7vw, 5.5rem)',
              fontWeight: 700, lineHeight: 1.05,
              marginBottom: 24,
              background: 'linear-gradient(135deg, var(--text) 50%, var(--gold))',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>
              Sifatli mahsulotlar<br />bir joyda
            </h1>
            <p style={{ fontSize: 18, color: 'var(--text-muted)', maxWidth: 480, margin: '0 auto 40px', lineHeight: 1.7 }}>
              Eng yaxshi brendlardan tanlangan mahsulotlar. Tez yetkazib berish. Kafolatli sifat.
            </p>
            <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/products" className="btn btn-gold" style={{ fontSize: 16, padding: '14px 36px' }}>
                Xarid qilish <ArrowRight size={18} />
              </Link>
              <Link to="/register" className="btn btn-outline" style={{ fontSize: 16, padding: '14px 36px' }}>
                Ro'yxatdan o'tish
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ──────────────────────────────────────── */}
      <section style={{ padding: '64px 0', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 32 }}>
            {[
              { icon: <Truck size={24} />, title: 'Tez yetkazish',     desc: '1-3 kun ichida' },
              { icon: <Shield size={24} />, title: 'Xavfsiz to\'lov',  desc: 'Stripe orqali' },
              { icon: <Star size={24} />, title: 'Sifat kafolati',     desc: '30 kun qaytarish' },
              { icon: <Zap size={24} />, title: 'Tezkor xizmat',       desc: '24/7 qo\'llab-quvvatlash' },
            ].map((f, i) => (
              <div key={i} style={{ textAlign: 'center', padding: '8px 16px' }}>
                <div style={{
                  width: 56, height: 56, borderRadius: 16,
                  background: 'rgba(201,168,76,0.1)', border: '1px solid rgba(201,168,76,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 16px', color: 'var(--gold)',
                }}>{f.icon}</div>
                <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem', marginBottom: 4 }}>{f.title}</h4>
                <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Products ─────────────────────────────── */}
      <section style={{ padding: '72px 0' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 40 }}>
            <div>
              <h2 className="page-title" style={{ marginBottom: 8 }}>Yangi mahsulotlar</h2>
              <p style={{ color: 'var(--text-muted)' }}>Eng so'nggi qo'shimchalar</p>
            </div>
            <Link to="/products" className="btn btn-outline" style={{ flexShrink: 0 }}>
              Barchasi <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="spinner" />
          ) : featured.length === 0 ? (
            <div className="empty-state">
              <div style={{ fontSize: '3rem' }}>🛍️</div>
              <h3>Mahsulotlar yo'q</h3>
              <p>Admin tomonidan mahsulotlar qo'shilishi kutilmoqda</p>
            </div>
          ) : (
            <div className="grid-4">
              {featured.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────── */}
      <section style={{
        margin: '0 24px 80px', borderRadius: 24,
        background: 'linear-gradient(135deg, rgba(201,168,76,0.12), rgba(201,168,76,0.04))',
        border: '1px solid rgba(201,168,76,0.2)',
        padding: '64px 48px', textAlign: 'center',
      }}>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.8rem, 4vw, 3rem)', marginBottom: 16 }}>
          Bugun boshla
        </h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 32, maxWidth: 400, margin: '0 auto 32px' }}>
          Minglab mahsulotlar orasidan o'zingizga kerakliklarini toping
        </p>
        <Link to="/products" className="btn btn-gold" style={{ fontSize: 16, padding: '14px 40px' }}>
          Xarid boshlash <ArrowRight size={18} />
        </Link>
      </section>
    </div>
  )
}
