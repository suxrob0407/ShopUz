import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { CreditCard, MapPin, CheckCircle, AlertCircle } from 'lucide-react'
import api from '../api/api'
import { useCart } from '../context/CartContext'
import toast from 'react-hot-toast'

// Stripe optional — agar VITE_STRIPE_PUBLIC_KEY bo'lmasa manual rejim
let stripeLoaded = false
let StripeElements = null

const CARD_STYLE = {
  style: {
    base: { color:'#f0ede8', fontFamily:'DM Sans,sans-serif', fontSize:'15px', '::placeholder':{ color:'#888890' } },
    invalid: { color:'#e05555' },
  }
}

function CheckoutInner({ stripePromise }) {
  const navigate = useNavigate()
  const { cart, clearCart } = useCart()
  const [stripe,   setStripe]   = useState(null)
  const [elements, setElements] = useState(null)
  const [step,     setStep]     = useState(1)
  const [loading,  setLoading]  = useState(false)
  const [orderId,  setOrderId]  = useState(null)
  const [useManual, setUseManual] = useState(!stripePromise)
  const [address,  setAddress]  = useState({ street:'', city:'', country:'Uzbekistan', zip:'' })

  const shipping = (cart.totalPrice || 0) > 500000 ? 0 : 25000
  const tax = 0
  const total = (cart.totalPrice || 0) + shipping

  useEffect(() => {
    if (stripePromise && !useManual) {
      stripePromise.then(s => setStripe(s))
    }
  }, [stripePromise])

  const handleAddress = async () => {
    if (!address.street || !address.city || !address.zip)
      return toast.error("Barcha maydonlarni to'ldiring")
    setLoading(true)
    try {
      const { data } = await api.post('/orders', { shippingAddress: address, paymentMethod: useManual ? 'manual' : 'stripe' })
      setOrderId(data._id)
      setStep(2)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Buyurtma xatosi')
    } finally { setLoading(false) }
  }

  const handleStripePayment = async () => {
    if (!stripe) return toast.error('Stripe yuklanmadi')
    const cardEl = elements?.getElement('card')
    if (!cardEl) return toast.error('Karta ma\'lumotlari kiritilmadi')
    setLoading(true)
    try {
      const { data } = await api.post('/payment/create-intent', { orderId })
      const result = await stripe.confirmCardPayment(data.clientSecret, {
        payment_method: { card: cardEl }
      })
      if (result.error) throw new Error(result.error.message)
      await api.post('/payment/confirm', { orderId, paymentIntentId: result.paymentIntent.id })
      await clearCart()
      setStep(3)
      toast.success("To'lov muvaffaqiyatli!")
    } catch (err) {
      toast.error(err.message || "To'lov xatosi")
    } finally { setLoading(false) }
  }

  const handleManualPayment = async () => {
    setLoading(true)
    try {
      await api.put(`/payment/${orderId}/pay`, { id: 'test_' + Date.now(), status: 'succeeded' })
      await clearCart()
      setStep(3)
      toast.success("Buyurtma qabul qilindi!")
    } catch (err) {
      toast.error(err.response?.data?.message || 'Xato')
    } finally { setLoading(false) }
  }

  const steps = ['Manzil', "To'lov", 'Tayyor']

  return (
    <div className="page">
      <div className="container">
        <h1 className="page-title">Buyurtma berish</h1>

        {/* Steps */}
        <div style={{ display:'flex', alignItems:'center', marginBottom:48, maxWidth:400 }}>
          {steps.map((s, i) => (
            <div key={i} style={{ display:'flex', alignItems:'center', flex: i < steps.length-1 ? 1 : 0 }}>
              <div style={{
                width:36, height:36, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center',
                background: step>i+1 ? 'var(--ok)' : step===i+1 ? 'var(--gold)' : 'var(--bg3)',
                color: step>=i+1 ? '#0d0d0f' : 'var(--muted)',
                fontWeight:700, fontSize:14, flexShrink:0,
                border:`2px solid ${step>=i+1 ? (step>i+1 ? 'var(--ok)' : 'var(--gold)') : 'var(--border)'}`,
              }}>{step>i+1 ? '✓' : i+1}</div>
              <span style={{ marginLeft:8, fontSize:13, color: step===i+1 ? 'var(--text)' : 'var(--muted)', whiteSpace:'nowrap' }}>{s}</span>
              {i < steps.length-1 && <div style={{ flex:1, height:1, background: step>i+1 ? 'var(--gold)' : 'var(--border)', margin:'0 12px' }} />}
            </div>
          ))}
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:32, alignItems:'start' }}>
          <div>
            {/* Step 1: Address */}
            {step === 1 && (
              <div className="card fade-up" style={{ padding:32 }}>
                <h2 style={{ fontFamily:'var(--serif)', fontSize:'1.5rem', marginBottom:28, display:'flex', alignItems:'center', gap:10 }}>
                  <MapPin size={20} color="var(--gold)" /> Yetkazib berish manzili
                </h2>
                <div className="form-group">
                  <label className="label">Ko'cha, uy raqami</label>
                  <input className="input-field" placeholder="Navoiy ko'chasi, 15-uy" value={address.street} onChange={e=>setAddress(a=>({...a,street:e.target.value}))} />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="label">Shahar</label>
                    <input className="input-field" placeholder="Toshkent" value={address.city} onChange={e=>setAddress(a=>({...a,city:e.target.value}))} />
                  </div>
                  <div className="form-group">
                    <label className="label">Pochta indeksi</label>
                    <input className="input-field" placeholder="100000" value={address.zip} onChange={e=>setAddress(a=>({...a,zip:e.target.value}))} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="label">Davlat</label>
                  <input className="input-field" value={address.country} onChange={e=>setAddress(a=>({...a,country:e.target.value}))} />
                </div>
                <button className="btn btn-gold" style={{ minWidth:200 }} onClick={handleAddress} disabled={loading}>
                  {loading ? 'Yuklanmoqda...' : 'Davom etish →'}
                </button>
              </div>
            )}

            {/* Step 2: Payment */}
            {step === 2 && (
              <div className="card fade-up" style={{ padding:32 }}>
                <h2 style={{ fontFamily:'var(--serif)', fontSize:'1.5rem', marginBottom:28, display:'flex', alignItems:'center', gap:10 }}>
                  <CreditCard size={20} color="var(--gold)" /> To'lov
                </h2>

                {useManual ? (
                  <div>
                    <div style={{ background:'rgba(201,168,76,0.08)', border:'1px solid rgba(201,168,76,0.2)', borderRadius:10, padding:'16px 20px', marginBottom:24, fontSize:14, color:'var(--muted)' }}>
                      <AlertCircle size={16} style={{ display:'inline', marginRight:8, color:'var(--gold)' }} />
                      Stripe sozlanmagan. Test rejimida buyurtma beriladi.
                    </div>
                    <button className="btn btn-gold" style={{ minWidth:220 }} onClick={handleManualPayment} disabled={loading}>
                      {loading ? 'Amalga oshirilmoqda...' : `$${total} — Buyurtma berish`}
                    </button>
                  </div>
                ) : (
                  <div id="stripe-card-container">
                    <div style={{ background:'var(--bg3)', border:'1px solid var(--border)', borderRadius:10, padding:'16px 18px', marginBottom:20 }}>
                      {/* Stripe CardElement shu yerga mount qilinadi */}
                      <div id="card-element" style={{ minHeight:24 }}></div>
                    </div>
                    <p style={{ fontSize:13, color:'var(--muted)', marginBottom:24 }}>🔒 Test karta: 4242 4242 4242 4242 | MM/YY: 12/34 | CVC: 123</p>
                    <button className="btn btn-gold" style={{ minWidth:220 }} onClick={handleStripePayment} disabled={loading}>
                      {loading ? 'Amalga oshirilmoqda...' : `$${total} To'lash`}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Done */}
            {step === 3 && (
              <div className="card fade-up" style={{ padding:56, textAlign:'center' }}>
                <CheckCircle size={64} color="var(--ok)" style={{ margin:'0 auto 24px' }} />
                <h2 style={{ fontFamily:'var(--serif)', fontSize:'2rem', marginBottom:12 }}>Buyurtma qabul qilindi!</h2>
                <p style={{ color:'var(--muted)', marginBottom:32 }}>Buyurtmangiz muvaffaqiyatli joylashtirildi. Tez orada yetkazib beriladi.</p>
                <div style={{ display:'flex', gap:12, justifyContent:'center' }}>
                  <button className="btn btn-gold" onClick={() => navigate('/orders')}>Buyurtmalarim</button>
                  <button className="btn btn-outline" onClick={() => navigate('/products')}>Xaridni davom ettirish</button>
                </div>
              </div>
            )}
          </div>

          {/* Summary */}
          {step < 3 && (
            <div className="card" style={{ padding:28, position:'sticky', top:88 }}>
              <h3 style={{ fontFamily:'var(--serif)', fontSize:'1.3rem', marginBottom:20 }}>Buyurtma xulosasi</h3>
              {cart.items?.map(item => (
                <div key={item._id} style={{ display:'flex', justifyContent:'space-between', marginBottom:10, fontSize:13 }}>
                  <span style={{ color:'var(--muted)' }}>{item.product?.name || 'Mahsulot'} ×{item.quantity}</span>
                  <span>${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              <div className="divider" />
              {[
                { l:'Mahsulotlar', v:`$${(cart.totalPrice||0).toFixed(2)}` },
                { l:'Yetkazish',   v: shipping === 0 ? 'Bepul' : `$${shipping}` },
                { l:'Soliq (12%)', v:`$${tax}` },
              ].map((r,i) => (
                <div key={i} style={{ display:'flex', justifyContent:'space-between', marginBottom:10, fontSize:14 }}>
                  <span style={{ color:'var(--muted)' }}>{r.l}</span><span>{r.v}</span>
                </div>
              ))}
              <div className="divider" />
              <div style={{ display:'flex', justifyContent:'space-between' }}>
                <span style={{ fontWeight:600 }}>Jami</span>
                <span style={{ fontFamily:'var(--serif)', fontSize:'1.4rem', fontWeight:700, color:'var(--gold)' }}>${total}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function CheckoutPage() {
  const stripeKey = import.meta.env.VITE_STRIPE_PUBLIC_KEY
  const hasStripe = stripeKey && !stripeKey.includes('your_stripe')
  return <CheckoutInner stripePromise={hasStripe ? import('@stripe/stripe-js').then(m => m.loadStripe(stripeKey)) : null} />
}
