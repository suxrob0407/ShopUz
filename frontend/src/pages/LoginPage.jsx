import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { login, loading } = useAuth()
  const navigate = useNavigate()
  const [form,    setForm]    = useState({ email: '', password: '' })
  const [showPwd, setShowPwd] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    const ok = await login(form.email, form.password)
    if (ok) navigate('/')
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <Link to="/" style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', fontWeight: 700 }}>
            Shop<span style={{ color: 'var(--gold)' }}>Uz</span>
          </Link>
          <p style={{ color: 'var(--text-muted)', marginTop: 8, fontSize: 15 }}>Hisobingizga kiring</p>
        </div>

        <div className="card fade-up" style={{ padding: '36px 32px' }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.8rem', marginBottom: 28 }}>Kirish</h2>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="label">Email</label>
              <input className="input-field" type="email" placeholder="email@example.com"
                value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} required />
            </div>

            <div className="form-group" style={{ position: 'relative' }}>
              <label className="label">Parol</label>
              <input className="input-field" type={showPwd ? 'text' : 'password'} placeholder="••••••••"
                value={form.password} onChange={e => setForm(f => ({...f, password: e.target.value}))} required
                style={{ paddingRight: 44 }} />
              <button type="button" onClick={() => setShowPwd(s => !s)}
                style={{ position: 'absolute', right: 12, bottom: 12, background: 'transparent', color: 'var(--text-muted)', padding: 0 }}>
                {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <button type="submit" className="btn btn-gold" style={{ width: '100%', justifyContent: 'center', padding: 14, fontSize: 15, marginTop: 8 }} disabled={loading}>
              {loading ? 'Yuklanmoqda...' : 'Kirish'}
            </button>
          </form>

          <div style={{ marginTop: 24, textAlign: 'center', fontSize: 14, color: 'var(--text-muted)' }}>
            Hisobingiz yo'qmi?{' '}
            <Link to="/register" style={{ color: 'var(--gold)', fontWeight: 500 }}>Ro'yxatdan o'ting</Link>
          </div>
        </div>

        {/* Demo hint */}
        <div style={{ marginTop: 20, padding: '14px 18px', background: 'rgba(201,168,76,0.06)', border: '1px solid rgba(201,168,76,0.15)', borderRadius: 10, fontSize: 13, color: 'var(--text-muted)', textAlign: 'center' }}>
          💡 Test uchun: admin@test.com / 123456
        </div>
      </div>
    </div>
  )
}
