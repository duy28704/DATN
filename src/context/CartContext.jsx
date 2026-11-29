import { createContext, useState, useEffect, useContext, useCallback, useMemo, useRef } from 'react'
import { ToastContext } from './ToastContext'
import { AuthContext } from './AuthContext'
import { ProductContext } from './ProductContext'
import { apiService } from '../services/api'

export const CartContext = createContext()

export const CartProvider = ({ children }) => {
  const { user } = useContext(AuthContext)
  const { products } = useContext(ProductContext)
  const toastCtx = useContext(ToastContext)

  // Initialize cart as an empty list (will be populated from the API when logged in)
  const [cartItems, setCartItems] = useState([])

  // Keep a ref to cartItems to avoid stale closures in callbacks and prevent duplicate API calls
  const cartItemsRef = useRef(cartItems)
  useEffect(() => {
    cartItemsRef.current = cartItems
  }, [cartItems])

  // Load user-specific cart from API when user logs in, or guest cart from localStorage
  useEffect(() => {
    let active = true
    if (user && user.email) {
      apiService.cart.get()
        .then(data => {
          if (active) {
            setCartItems(data || [])
          }
        })
        .catch(err => {
          console.error('[CartContext] Error fetching cart from API', err)
          if (active) {
            setCartItems([])
          }
        })
    } else {
      setCartItems([])
    }
    return () => {
      active = false
    }
  }, [user])

  // Add item to cart (requires logged-in user)
  const addToCart = useCallback((product, quantity = 1, configuration = 'Standard') => {
    if (!user || !user.email) {
      if (toastCtx?.showToast) {
        toastCtx.showToast({
          type: 'error',
          title: 'Yêu cầu đăng nhập',
          message: 'Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng!'
        })
      }
      return false
    }

    // Check stock before updating state or calling API
    const prevItems = cartItemsRef.current;
    const existingItemIndex = prevItems.findIndex(
      (item) => item.id === product.id && item.configuration === configuration
    )
    const currentQty = existingItemIndex > -1 ? prevItems[existingItemIndex].quantity : 0;
    const newQty = currentQty + quantity;
    const stock = product.stockQuantity != null ? product.stockQuantity : 50;

    if (newQty > stock) {
      if (toastCtx?.showToast) {
        toastCtx.showToast({
          type: 'error',
          title: 'Vượt quá tồn kho',
          message: `Sản phẩm này chỉ còn tối đa ${stock} cái trong kho!`
        })
      }
      return false;
    }

    // Fast state update
    setCartItems((prevItems) => {
      const idx = prevItems.findIndex(
        (item) => item.id === product.id && item.configuration === configuration
      )

      if (idx > -1) {
        const newItems = [...prevItems]
        newItems[idx].quantity += quantity
        return newItems
      } else {
        return [...prevItems, { id: product.id, quantity, configuration }]
      }
    })

    // Async sync in background (only when logged in)
    if (user && user.email) {
      apiService.cart.add(product.id, quantity, configuration)
        .catch(err => {
          console.error('[CartContext] Error adding item to database', err)
        })
    }

    // Show Toast notification
    if (toastCtx?.showToast) {
      toastCtx.showToast({
        type: 'cart',
        title: 'Đã thêm vào giỏ hàng',
        message: `${product.name} — Cấu hình: ${configuration}`,
        image: product.image,
        duration: 3500
      })
    }
    return true
  }, [toastCtx, user])

  const removeFromCart = useCallback((productId, configuration) => {
    // Fast state update
    setCartItems((prevItems) =>
      prevItems.filter(
        (item) => !(item.id === productId && item.configuration === configuration)
      )
    )

    // Async sync in background
    if (user && user.email) {
      apiService.cart.remove(productId, configuration)
        .catch(err => {
          console.error('[CartContext] Error removing item from database', err)
        })
    }
  }, [user])

  const updateQuantity = useCallback((productId, configuration, amount) => {
    const currentItems = cartItemsRef.current
    const item = currentItems.find(i => String(i.id) === String(productId) && i.configuration === configuration)
    if (!item) return

    const newQty = item.quantity + amount

    // Verify stock if increasing quantity
    if (amount > 0) {
      const catalogProd = products.find(p => String(p.id) === String(productId))
      const stock = catalogProd ? (catalogProd.stockQuantity != null ? catalogProd.stockQuantity : 50) : 50
      if (newQty > stock) {
        if (toastCtx?.showToast) {
          toastCtx.showToast({
            type: 'error',
            title: 'Vượt quá tồn kho',
            message: `Sản phẩm này chỉ còn tối đa ${stock} cái trong kho!`
          })
        }
        return
      }
    }

    // 1. Fast state update
    setCartItems((prevItems) => {
      return prevItems
        .map((i) => {
          if (String(i.id) === String(productId) && i.configuration === configuration) {
            return { ...i, quantity: newQty }
          }
          return i
        })
        .filter((i) => i.quantity > 0)
    })

    // 2. Async sync in background (outside the React render phase!)
    if (user && user.email) {
      if (newQty <= 0) {
        apiService.cart.remove(productId, configuration)
          .catch(err => console.error('[CartContext] Error removing quantity', err))
      } else {
        apiService.cart.updateQuantity(productId, configuration, newQty)
          .catch(err => console.error('[CartContext] Error updating quantity', err))
      }
    }
  }, [products, toastCtx, user])

  const setItemQuantity = useCallback((productId, configuration, rawQuantity) => {
    const currentItems = cartItemsRef.current
    const item = currentItems.find(i => String(i.id) === String(productId) && i.configuration === configuration)
    if (!item) return

    const parsed = parseInt(rawQuantity, 10)
    let targetQty = Number.isNaN(parsed) || parsed < 1 ? 1 : parsed

    const catalogProd = products.find(p => String(p.id) === String(productId))
    const stock = catalogProd ? (catalogProd.stockQuantity != null ? catalogProd.stockQuantity : 50) : 50
    if (targetQty > stock) {
      if (toastCtx?.showToast) {
        toastCtx.showToast({
          type: 'error',
          title: 'Vượt quá tồn kho',
          message: `Sản phẩm này chỉ còn tối đa ${stock} cái trong kho!`
        })
      }
      targetQty = Math.max(1, stock)
    }

    if (targetQty === item.quantity) return

    setCartItems((prevItems) =>
      prevItems.map((i) =>
        String(i.id) === String(productId) && i.configuration === configuration
          ? { ...i, quantity: targetQty }
          : i
      )
    )

    if (user && user.email) {
      apiService.cart.updateQuantity(productId, configuration, targetQty)
        .catch(err => console.error('[CartContext] Error setting quantity', err))
    }
  }, [products, toastCtx, user])

  const clearCart = useCallback(() => {
    // Fast state update
    setCartItems([])

    // Async sync in background
    if (user && user.email) {
      apiService.cart.clear()
        .catch(err => {
          console.error('[CartContext] Error clearing database cart', err)
        })
    } else {
      localStorage.removeItem('nexus_guest_cart')
    }
  }, [user])

  // Resolve cart item details and prices dynamically against catalog products
  const resolvedCartItems = useMemo(() => {
    return cartItems
      .map((item) => {
        const catalogProd = products.find((p) => String(p.id) === String(item.id))
        if (catalogProd) {
          let price = (item.price !== undefined && item.price !== null) 
            ? item.price 
            : catalogProd.price;
          
          if ((item.price === undefined || item.price === null) && 
              item.configuration && item.configuration.includes('Hiệu năng cao')) {
            price += 2500000;
          }
          return {
            ...item,
            name: catalogProd.name,
            price: price,
            displayPrice: String(price),
            image: catalogProd.image,
            imagesList: catalogProd.imagesList
          }
        }
        return null
      })
      .filter(Boolean)
  }, [cartItems, products])

  // Calculate totals
  const cartCount = resolvedCartItems.reduce((total, item) => total + item.quantity, 0)
  const cartSubtotal = resolvedCartItems.reduce((total, item) => total + item.price * item.quantity, 0)
  const cartShipping = cartSubtotal > 15000000 || cartSubtotal === 0 ? 0 : 50000
  const cartTotal = cartSubtotal + cartShipping

  return (
    <CartContext.Provider
      value={{
        cartItems: resolvedCartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        setItemQuantity,
        clearCart,
        cartCount,
        cartSubtotal,
        cartShipping,
        cartTotal
      }}
    >
      {children}
    </CartContext.Provider>
  )
}
