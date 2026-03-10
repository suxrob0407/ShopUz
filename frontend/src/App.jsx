import { Routes, Route } from 'react-router-dom'
import { AuthProvider }    from './context/AuthContext'
import { CartProvider }    from './context/CartContext'
import Navbar              from './components/Navbar'
import ProtectedRoute      from './components/ProtectedRoute'
import HomePage            from './pages/HomePage'
import ProductsPage        from './pages/ProductsPage'
import ProductDetailPage   from './pages/ProductDetailPage'
import CartPage            from './pages/CartPage'
import CheckoutPage        from './pages/CheckoutPage'
import OrdersPage          from './pages/OrdersPage'
import LoginPage           from './pages/LoginPage'
import RegisterPage        from './pages/RegisterPage'

function Layout() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/"             element={<HomePage />} />
          <Route path="/products"     element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/login"        element={<LoginPage />} />
          <Route path="/register"     element={<RegisterPage />} />
          <Route path="/cart"      element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
          <Route path="/checkout"  element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
          <Route path="/orders"    element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
          <Route path="*" element={
            <div className="page">
              <div className="container empty-state">
                <div style={{ fontSize:'4rem' }}>🌌</div>
                <h3>404 — Sahifa topilmadi</h3>
                <a href="/" className="btn btn-gold" style={{ marginTop:24, display:'inline-flex' }}>Bosh sahifaga</a>
              </div>
            </div>
          } />
        </Routes>
      </main>
      <footer style={{ borderTop:'1px solid var(--border)', padding:'40px 24px', textAlign:'center', color:'var(--muted)', fontSize:14 }}>
        <div style={{ fontFamily:'var(--serif)', fontSize:'1.4rem', fontWeight:700, marginBottom:8 }}>
          Shop<span style={{ color:'var(--gold)' }}>Uz</span>
        </div>
        <p>© 2024 ShopUz — Barcha huquqlar himoyalangan</p>
      </footer>
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Layout />
      </CartProvider>
    </AuthProvider>
  )
}
