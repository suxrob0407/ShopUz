import { createContext, useContext, useState, useEffect } from 'react'
import api from '../api/api'
import toast from 'react-hot-toast'
import { useAuth } from './AuthContext'

const CartContext = createContext()

export const CartProvider = ({ children }) => {
  const { user } = useAuth()
  const [cart,    setCart]    = useState({ items: [], totalPrice: 0 })
  const [loading, setLoading] = useState(false)

  const fetchCart = async () => {
    if (!user) return
    try { const { data } = await api.get('/cart'); setCart(data) } catch {}
  }

  useEffect(() => { fetchCart() }, [user])

  const addToCart = async (productId, quantity = 1) => {
    if (!user) { toast.error('Avval tizimga kiring!'); return }
    setLoading(true)
    try {
      const { data } = await api.post('/cart', { productId, quantity })
      setCart(data)
      toast.success("Savatga qo'shildi!")
    } catch (err) {
      toast.error(err.response?.data?.message || 'Xato')
    } finally { setLoading(false) }
  }

  // FIX: itemId ishlatiladi (backend bilan mos)
  const updateItem = async (itemId, quantity) => {
    try {
      const { data } = await api.put(`/cart/${itemId}`, { quantity })
      setCart(data)
    } catch (err) { toast.error(err.response?.data?.message || 'Xato') }
  }

  const removeItem = async (itemId) => {
    try {
      const { data } = await api.delete(`/cart/${itemId}`)
      setCart(data)
      toast.success("O'chirildi")
    } catch {}
  }

  const clearCart = async () => {
    try {
      await api.delete('/cart')
      setCart({ items: [], totalPrice: 0 })
    } catch {}
  }

  const itemCount = cart.items?.reduce((sum, i) => sum + i.quantity, 0) || 0

  return (
    <CartContext.Provider value={{ cart, loading, itemCount, fetchCart, addToCart, updateItem, removeItem, clearCart }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
