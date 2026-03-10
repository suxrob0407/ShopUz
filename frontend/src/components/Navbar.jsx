import { Link, NavLink, useNavigate } from 'react-router-dom'
import { ShoppingBag, User, LogOut, Package, ChevronDown, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth()
  const { itemCount } = useCart()
  const navigate = useNavigate()
  const [menuOpen,    setMenuOpen]    = useState(false)
  const [dropOpen,    setDropOpen]    = useState(false)
  const [mobileOpen,  setMobileOpen]  = useState(false)

  const handleLogout = () => {
    logout()
    setDropOpen(false)
    navigate('/')
  }

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'rgba(13,13,15,0.92)', backdropFilter: 'blur(20px)',
      borderBottom: '1px solid #2a2a32', height: 72,
    }}>
      <div className="container" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        
        {/* Logo */}
        <Link to="/" style={{ fontFamily: 'var(--font-serif)', fontSize: '1.6rem', fontWeight: 700, letterSpacing: '0.02em' }}>
          Shop<span style={{ color: 'var(--gold)' }}>Uz</span>
        </Link>

        {/* Desktop Nav Links */}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }} className="desktop-nav">
          {['/', '/products'].map((path, i) => (
            <NavLink key={path} to={path} end={path === '/'}
              style={({ isActive }) => ({
                padding: '8px 16px', borderRadius: 8, fontSize: 14, fontWeight: 500,
                color: isActive ? 'var(--gold)' : 'var(--text-muted)',
                background: isActive ? 'rgba(201,168,76,0.08)' : 'transparent',
                transition: 'all 0.2s',
              })}>
              {i === 0 ? 'Bosh sahifa' : 'Mahsulotlar'}
            </NavLink>
          ))}
          {user && (
            <NavLink to="/orders"
              style={({ isActive }) => ({
                padding: '8px 16px', borderRadius: 8, fontSize: 14, fontWeight: 500,
                color: isActive ? 'var(--gold)' : 'var(--text-muted)',
                background: isActive ? 'rgba(201,168,76,0.08)' : 'transparent',
                transition: 'all 0.2s',
              })}>
              Buyurtmalarim
            </NavLink>
          )}
        </div>

        {/* Right actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          
          {/* Cart */}
          <Link to="/cart" style={{ position: 'relative', padding: 10, borderRadius: 10, background: 'var(--bg3)', display: 'flex', alignItems: 'center' }}>
            <ShoppingBag size={20} color="var(--text-muted)" />
            {itemCount > 0 && (
              <span style={{
                position: 'absolute', top: 4, right: 4,
                background: 'var(--gold)', color: '#0d0d0f',
                borderRadius: '50%', width: 16, height: 16,
                fontSize: 10, fontWeight: 700,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>{itemCount}</span>
            )}
          </Link>

          {/* User menu */}
          {user ? (
            <div style={{ position: 'relative' }}>
              <button onClick={() => setDropOpen(!dropOpen)} style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px',
                borderRadius: 10, background: 'var(--bg3)', color: 'var(--text)',
                fontSize: 14, fontWeight: 500,
              }}>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--gold), var(--gold-light))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 12, fontWeight: 700, color: '#0d0d0f',
                }}>
                  {user.name[0].toUpperCase()}
                </div>
                <span className="desktop-nav">{user.name.split(' ')[0]}</span>
                <ChevronDown size={14} color="var(--text-muted)" />
              </button>

              {dropOpen && (
                <div style={{
                  position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                  background: 'var(--bg2)', border: '1px solid var(--border)',
                  borderRadius: 12, padding: 8, minWidth: 180,
                  boxShadow: 'var(--shadow)',
                }}>
                  {isAdmin && (
                    <Link to="/admin" onClick={() => setDropOpen(false)} style={{
                      display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px',
                      borderRadius: 8, fontSize: 14, color: 'var(--gold)',
                    }}>
                      <Package size={16} /> Admin panel
                    </Link>
                  )}
                  <Link to="/profile" onClick={() => setDropOpen(false)} style={{
                    display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px',
                    borderRadius: 8, fontSize: 14, color: 'var(--text)',
                  }}>
                    <User size={16} /> Profilim
                  </Link>
                  <div style={{ height: 1, background: 'var(--border)', margin: '4px 0' }} />
                  <button onClick={handleLogout} style={{
                    width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px',
                    borderRadius: 8, fontSize: 14, color: 'var(--error)', background: 'transparent',
                  }}>
                    <LogOut size={16} /> Chiqish
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <Link to="/login" className="btn btn-outline" style={{ padding: '8px 20px', fontSize: 13 }}>Kirish</Link>
              <Link to="/register" className="btn btn-gold" style={{ padding: '8px 20px', fontSize: 13 }}>Ro'yxat</Link>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) { .desktop-nav { display: none !important; } }
      `}</style>
    </nav>
  )
}
