import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function RegisterPage() {
  const { register, loading } = useAuth()
  const navigate = useNavigate()
  const [form,    setForm]    = useState({ name: '', email: '', password: '', confirm: '' })
  const [showPwd, setShowPwd] = useState(false)
  const [error,   setError]   = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirm) return setError('Parollar mos emas')
    if (form.password.length < 6) return setError('Parol kamida 6 ta belgi bo\'lishi kerak')
    const ok = await register(form.name, form.email, form.password)
    if (ok) navigate('/')
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 440 }}>
        
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <Link to="/" style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', fontWeight: 700 }}>
            Shop<span style={{ color: 'var(--gold)' }}>Uz</span>
          </Link>
          <p style={{ color: 'var(--text-muted)', marginTop: 8 }}>Yangi hisob yarating</p>
        </div>

        <div className="card fade-up" style={{ padding: '36px 32px' }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.8rem', marginBottom: 28 }}>Ro'yxatdan o'tish</h2>

          {error && (
            <div style={{ background: 'rgba(224,85,85,0.1)', border: '1px solid rgba(224,85,85,0.3)', borderRadius: 8, padding: '12px 16px', marginBottom: 20, fontSize: 14, color: 'var(--error)' }}>
              ⚠ {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="label">Ism familiya</label>
              <input className="input-field" type="text" placeholder="Ali Valiyev"
                value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} required />
            </div>

            <div className="form-group">
              <label className="label">Email</label>
              <input className="input-field" type="email" placeholder="email@example.com"
                value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} required />
            </div>

            <div className="form-row">
              <div className="form-group" style={{ position: 'relative' }}>
                <label className="label">Parol</label>
                <input className="input-field" type={showPwd ? 'text' : 'password'} placeholder="••••••"
                  value={form.password} onChange={e => setForm(f => ({...f, password: e.target.value}))} required style={{ paddingRight: 44 }} />
                <button type="button" onClick={() => setShowPwd(s => !s)}
                  style={{ position: 'absolute', right: 12, bottom: 12, background: 'transparent', color: 'var(--text-muted)', padding: 0 }}>
                  {showPwd ? <EyeOff size={18}/> : <Eye size={18}/>}
                </button>
              </div>
              <div className="form-group">
                <label className="label">Tasdiqlash</label>
                <input className="input-field" type={showPwd ? 'text' : 'password'} placeholder="••••••"
                  value={form.confirm} onChange={e => setForm(f => ({...f, confirm: e.target.value}))} required />
              </div>
            </div>

            <button type="submit" className="btn btn-gold" style={{ width: '100%', justifyContent: 'center', padding: 14, fontSize: 15, marginTop: 8 }} disabled={loading}>
              {loading ? 'Yaratilmoqda...' : 'Hisob yaratish'}
            </button>
          </form>

          <div style={{ marginTop: 24, textAlign: 'center', fontSize: 14, color: 'var(--text-muted)' }}>
            Hisobingiz bormi?{' '}
            <Link to="/login" style={{ color: 'var(--gold)', fontWeight: 500 }}>Kiring</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
