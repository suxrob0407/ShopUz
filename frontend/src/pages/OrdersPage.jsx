import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Package, ChevronRight } from 'lucide-react'
import api from '../api/api'

const STATUS_MAP = {
  pending:    { label: 'Kutilmoqda',   cls: 'badge-gray'  },
  paid:       { label: 'To\'langan',   cls: 'badge-green' },
  processing: { label: 'Tayyorlanmoqda', cls: 'badge-gold' },
  shipped:    { label: 'Yuborildi',    cls: 'badge-gold'  },
  delivered:  { label: 'Yetkazildi',   cls: 'badge-green' },
  cancelled:  { label: 'Bekor qilindi', cls: 'badge-red'  },
}

export default function OrdersPage() {
  const [orders,  setOrders]  = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/orders/my')
      .then(r => setOrders(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="spinner" style={{ marginTop: 120 }} />

  return (
    <div className="page">
      <div className="container">
        <h1 className="page-title">Buyurtmalarim</h1>
        <p className="page-subtitle">{orders.length} ta buyurtma</p>

        {orders.length === 0 ? (
          <div className="empty-state">
            <Package size={48} color="var(--border)" />
            <h3>Buyurtmalar yo'q</h3>
            <p>Hali birorta buyurtma bermadingiz</p>
            <Link to="/products" className="btn btn-gold" style={{ marginTop: 24 }}>Xarid qilish</Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {orders.map(order => {
              const st = STATUS_MAP[order.status] || STATUS_MAP.pending
              return (
                <div key={order._id} className="card fade-up" style={{ padding: '24px 28px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
                        <span style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem', fontWeight: 600 }}>
                          #{order._id.slice(-8).toUpperCase()}
                        </span>
                        <span className={`badge ${st.cls}`}>{st.label}</span>
                        {order.isPaid && <span className="badge badge-green">✓ To'langan</span>}
                      </div>
                      <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                        {new Date(order.createdAt).toLocaleDateString('uz-UZ', { year:'numeric', month:'long', day:'numeric' })}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.4rem', fontWeight: 700, color: 'var(--gold)' }}>
                        ${order.totalPrice?.toFixed(2)}
                      </div>
                      <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{order.items?.length} ta mahsulot</p>
                    </div>
                  </div>

                  {/* Items preview */}
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
                    {order.items?.slice(0, 4).map((item, i) => (
                      <div key={i} style={{
                        padding: '6px 12px', background: 'var(--bg3)',
                        borderRadius: 8, fontSize: 13, color: 'var(--text-muted)',
                        border: '1px solid var(--border)',
                      }}>
                        {item.name} <span style={{ color: 'var(--text)' }}>×{item.quantity}</span>
                      </div>
                    ))}
                    {order.items?.length > 4 && (
                      <span style={{ padding: '6px 12px', fontSize: 13, color: 'var(--text-muted)' }}>+{order.items.length - 4} ta</span>
                    )}
                  </div>

                  {/* Delivery address */}
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                    📍 {order.shippingAddress?.street}, {order.shippingAddress?.city}, {order.shippingAddress?.country}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
