import { useEffect, useState } from 'react'
import { useAuth } from './useAuth'
import { CartContext } from './cart-context'

function getCartStorageKey(userId) {
  return `shopnear-cart-${userId}`
}

export function CartProvider({ children }) {
  const { user, profile } = useAuth()
  const [items, setItems] = useState([])
  const [checkoutItem, setCheckoutItem] = useState(null)

  useEffect(() => {
    if (!user || profile?.account_type !== 'customer') {
      setItems([])
      setCheckoutItem(null)
      return
    }

    try {
      const storedCart = localStorage.getItem(getCartStorageKey(user.id))
      setItems(storedCart ? JSON.parse(storedCart) : [])
    } catch {
      setItems([])
    }
  }, [profile?.account_type, user])

  useEffect(() => {
    if (!user || profile?.account_type !== 'customer') {
      return
    }

    localStorage.setItem(getCartStorageKey(user.id), JSON.stringify(items))
  }, [items, profile?.account_type, user])

  function addItem(product) {
    if (!product?.id) {
      return false
    }

    setItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.product_id === product.id)

      if (existingItem) {
        return currentItems.map((item) => (
          item.product_id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        ))
      }

      return [
        ...currentItems,
        {
          product_id: product.id,
          product_name: product.name,
          price: Number(product.price) || 0,
          image_url: product.image_url || null,
          seller_id: product.seller_id,
          seller_name: product.seller_name || 'Local Seller',
          quantity: 1,
        },
      ]
    })

    return true
  }

  function increaseQuantity(productId) {
    setItems((currentItems) => currentItems.map((item) => (
      item.product_id === productId
        ? { ...item, quantity: item.quantity + 1 }
        : item
    )))
  }

  function decreaseQuantity(productId) {
    setItems((currentItems) => currentItems.flatMap((item) => {
      if (item.product_id !== productId) {
        return [item]
      }

      return item.quantity > 1
        ? [{ ...item, quantity: item.quantity - 1 }]
        : []
    }))
  }

  function removeItem(productId) {
    setItems((currentItems) => currentItems.filter((item) => item.product_id !== productId))
  }

  function clearCart() {
    setItems([])
  }

  function startCheckout(product) {
    if (!product?.id) {
      return false
    }

    setCheckoutItem({
      product_id: product.id,
      product_name: product.name,
      price: Number(product.price) || 0,
      image_url: product.image_url || null,
      seller_id: product.seller_id,
      seller_name: product.seller_name || 'Local Seller',
      quantity: 1,
    })

    return true
  }

  function increaseCheckoutQuantity() {
    setCheckoutItem((item) => item
      ? { ...item, quantity: item.quantity + 1 }
      : item)
  }

  function decreaseCheckoutQuantity() {
    setCheckoutItem((item) => item
      ? { ...item, quantity: Math.max(1, item.quantity - 1) }
      : item)
  }

  function clearCheckout() {
    setCheckoutItem(null)
  }

  const itemCount = items.reduce((total, item) => total + item.quantity, 0)
  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  )

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        cartTotal: subtotal,
        addItem,
        increaseQuantity,
        decreaseQuantity,
        removeItem,
        clearCart,
        checkoutItem,
        startCheckout,
        increaseCheckoutQuantity,
        decreaseCheckoutQuantity,
        clearCheckout,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}
