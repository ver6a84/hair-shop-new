'use client'

import { createContext, useContext } from 'react'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { useDiscount } from '@/hooks/useDiscount'

const CartContext = createContext()

export function CartProvider({ children }) {
  const [cartItems, setCartItems, isReady] = useLocalStorage('cart', [])
  const { discounted } = useDiscount()

  const addToCart = (productData) => {
    const {
      product_id, variantId, name, name_ru, price, image, article, quantity = 1, color, category,
      color_display_name = null, color_display_name_ru = null,
    } = productData
    const cartItemId = `${product_id}-${variantId}`

    const existingItemIndex = cartItems.findIndex(item => item.id === cartItemId)

    if (existingItemIndex >= 0) {
      setCartItems(cartItems.map((item, index) =>
        index === existingItemIndex ? { ...item, quantity: item.quantity + quantity } : item
      ))
    } else {
      const newItem = {
        id: cartItemId,
        product_id,
        variantId,
        name,
        name_ru,
        price,
        image,
        article,
        quantity,
        color,
        // shown in the cart; older cart items only have the colour code
        color_display_name,
        color_display_name_ru,
        category
      }
      setCartItems([...cartItems, newItem])
    }
  }

  const removeFromCart = (itemId) => {
    setCartItems(cartItems.filter(item => item.id !== itemId))
  }

  const updateQuantity = (itemId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId)
      return
    }

    setCartItems(cartItems.map(item =>
      item.id === itemId ? { ...item, quantity: newQuantity } : item
    ))
  }

  const clearCart = () => {
    setCartItems([])
  }

  // current full prices from the server; null means the variant is no longer sold
  const syncPrices = (items) => {
    const prices = new Map(items.map((item) => [item.variant_id, item.price]))
    setCartItems(cartItems
      .filter((item) => prices.get(item.variantId) !== null)
      .map((item) => ({ ...item, price: prices.get(item.variantId) ?? item.price })))
  }

  // items keep the full price; the discount is applied to one piece, exactly as the server does
  const fullTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const total = cartItems.reduce((sum, item) => sum + discounted(item.price) * item.quantity, 0)
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)

  const value = {
    cartItems,
    total,
    fullTotal,
    syncPrices,
    itemCount,
    isReady,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart
  }

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
