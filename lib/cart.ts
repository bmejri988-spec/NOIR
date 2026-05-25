import type { Product } from "@/lib/products"

export type CartItem = Product & {
  quantity: number
}

function getCartStorageKey(userId: string) {
  return `noir-cart:${userId}`
}

function readCart(userId: string): CartItem[] {
  if (typeof window === "undefined") {
    return []
  }

  const storedCart = window.localStorage.getItem(getCartStorageKey(userId))

  if (!storedCart) {
    return []
  }

  try {
    const parsedCart = JSON.parse(storedCart)
    return Array.isArray(parsedCart) ? parsedCart : []
  } catch {
    return []
  }
}

function writeCart(userId: string, cart: CartItem[]) {
  if (typeof window === "undefined") {
    return
  }

  window.localStorage.setItem(getCartStorageKey(userId), JSON.stringify(cart))
}

export function getCartItems(userId: string) {
  return readCart(userId)
}

export function getCartCount(userId: string) {
  return readCart(userId).reduce((total, item) => total + item.quantity, 0)
}

export function addItemToCart(userId: string, product: Product) {
  const cart = readCart(userId)
  const existingItem = cart.find((item) => item.id === product.id)

  if (existingItem) {
    const updatedCart = cart.map((item) =>
      item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
    )

    writeCart(userId, updatedCart)
    return updatedCart
  }

  const nextCart = [...cart, { ...product, quantity: 1 }]
  writeCart(userId, nextCart)
  return nextCart
}

export function updateCartItemQuantity(
  userId: string,
  productId: string,
  quantity: number,
) {
  const cart = readCart(userId)

  if (quantity <= 0) {
    const filteredCart = cart.filter((item) => item.id !== productId)
    writeCart(userId, filteredCart)
    return filteredCart
  }

  const updatedCart = cart.map((item) =>
    item.id === productId ? { ...item, quantity } : item,
  )

  writeCart(userId, updatedCart)
  return updatedCart
}

export function removeCartItem(userId: string, productId: string) {
  const cart = readCart(userId).filter((item) => item.id !== productId)
  writeCart(userId, cart)
  return cart
}

export function clearCart(userId: string) {
  writeCart(userId, [])
  return []
}
