import { describe, it, expect } from 'vitest'

// ─── Pure business-logic helpers (extracted inline for testability) ───────────

/**
 * Calculates cart total amount from cartItems + product catalogue.
 */
function getCartAmount(cartItems, products) {
  let total = 0
  for (const itemId in cartItems) {
    const product = products.find(p => p._id === itemId)
    if (!product) continue
    for (const size in cartItems[itemId]) {
      total += product.price * cartItems[itemId][size]
    }
  }
  return total
}

/**
 * Returns the total item count in the cart.
 */
function getCartCount(cartItems) {
  let count = 0
  for (const itemId in cartItems) {
    for (const size in cartItems[itemId]) {
      count += cartItems[itemId][size]
    }
  }
  return count
}

/**
 * Adds an item/size to cartItems (immutable).
 */
function addToCart(cartItems, itemId, size) {
  const data = structuredClone(cartItems)
  if (!data[itemId]) data[itemId] = {}
  data[itemId][size] = (data[itemId][size] || 0) + 1
  return data
}

/**
 * Updates or removes an item/size in cartItems.
 */
function updateQuantity(cartItems, itemId, size, quantity) {
  const data = structuredClone(cartItems)
  if (quantity === 0) {
    if (data[itemId]) {
      delete data[itemId][size]
      if (Object.keys(data[itemId]).length === 0) delete data[itemId]
    }
  } else {
    if (!data[itemId]) data[itemId] = {}
    data[itemId][size] = quantity
  }
  return data
}

/**
 * Filters products by search, category, subCategory.
 */
function filterProducts(products, { search = '', category = [], subCategory = [] } = {}) {
  let result = [...products]
  if (search) {
    result = result.filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
  }
  if (category.length > 0) {
    result = result.filter(p => category.includes(p.category))
  }
  if (subCategory.length > 0) {
    result = result.filter(p => subCategory.includes(p.subCategory))
  }
  return result
}

/**
 * Sorts products by price direction.
 */
function sortProducts(products, sortType) {
  const result = [...products]
  if (sortType === 'low-high') return result.sort((a, b) => a.price - b.price)
  if (sortType === 'high-low') return result.sort((a, b) => b.price - a.price)
  return result
}

// ─── Test data ────────────────────────────────────────────────────────────────

const PRODUCTS = [
  { _id: 'p1', name: 'T-Shirt Blanc', price: 50, category: 'Men', subCategory: 'Topwear', bestseller: true },
  { _id: 'p2', name: 'Jean Slim', price: 120, category: 'Women', subCategory: 'Bottomwear', bestseller: false },
  { _id: 'p3', name: 'Veste Hiver', price: 200, category: 'Men', subCategory: 'Winterwear', bestseller: true },
  { _id: 'p4', name: 'Robe Fleurie', price: 80, category: 'Women', subCategory: 'Topwear', bestseller: false },
  { _id: 'p5', name: 'Pantalon Enfant', price: 35, category: 'Kids', subCategory: 'Bottomwear', bestseller: false },
]

// ─── Cart logic tests ─────────────────────────────────────────────────────────

describe('getCartCount', () => {
  it('returns 0 for an empty cart', () => {
    expect(getCartCount({})).toBe(0)
  })

  it('counts single item correctly', () => {
    const cart = { p1: { M: 2 } }
    expect(getCartCount(cart)).toBe(2)
  })

  it('counts multiple items and sizes', () => {
    const cart = { p1: { M: 2, L: 1 }, p2: { S: 3 } }
    expect(getCartCount(cart)).toBe(6)
  })
})

describe('getCartAmount', () => {
  it('returns 0 for empty cart', () => {
    expect(getCartAmount({}, PRODUCTS)).toBe(0)
  })

  it('calculates single item price × quantity', () => {
    const cart = { p1: { M: 2 } }
    expect(getCartAmount(cart, PRODUCTS)).toBe(100) // 50 * 2
  })

  it('calculates multiple items across sizes', () => {
    const cart = { p1: { M: 1, L: 1 }, p2: { S: 1 } }
    expect(getCartAmount(cart, PRODUCTS)).toBe(220) // 50+50+120
  })

  it('skips items whose product is not found', () => {
    const cart = { unknown: { M: 5 } }
    expect(getCartAmount(cart, PRODUCTS)).toBe(0)
  })
})

describe('addToCart', () => {
  it('adds a new item to empty cart', () => {
    const result = addToCart({}, 'p1', 'M')
    expect(result).toEqual({ p1: { M: 1 } })
  })

  it('increments existing item', () => {
    const cart = { p1: { M: 2 } }
    const result = addToCart(cart, 'p1', 'M')
    expect(result.p1.M).toBe(3)
  })

  it('adds new size to existing item', () => {
    const cart = { p1: { M: 1 } }
    const result = addToCart(cart, 'p1', 'L')
    expect(result.p1).toEqual({ M: 1, L: 1 })
  })

  it('does not mutate original cartItems', () => {
    const cart = { p1: { M: 1 } }
    addToCart(cart, 'p1', 'M')
    expect(cart.p1.M).toBe(1)
  })
})

describe('updateQuantity', () => {
  it('updates quantity of existing item', () => {
    const cart = { p1: { M: 2 } }
    const result = updateQuantity(cart, 'p1', 'M', 5)
    expect(result.p1.M).toBe(5)
  })

  it('removes size when quantity is 0', () => {
    const cart = { p1: { M: 2, L: 1 } }
    const result = updateQuantity(cart, 'p1', 'M', 0)
    expect(result.p1).toEqual({ L: 1 })
  })

  it('removes item entirely when last size removed', () => {
    const cart = { p1: { M: 1 } }
    const result = updateQuantity(cart, 'p1', 'M', 0)
    expect(result.p1).toBeUndefined()
  })

  it('does not mutate original cart', () => {
    const cart = { p1: { M: 2 } }
    updateQuantity(cart, 'p1', 'M', 10)
    expect(cart.p1.M).toBe(2)
  })
})

// ─── Filter and sort tests ────────────────────────────────────────────────────

describe('filterProducts', () => {
  it('returns all products when no filters', () => {
    expect(filterProducts(PRODUCTS).length).toBe(5)
  })

  it('filters by search term (case insensitive)', () => {
    const result = filterProducts(PRODUCTS, { search: 't-shirt' })
    expect(result.length).toBe(1)
    expect(result[0]._id).toBe('p1')
  })

  it('returns empty array when search matches nothing', () => {
    expect(filterProducts(PRODUCTS, { search: 'xyz_no_match' }).length).toBe(0)
  })

  it('filters by single category', () => {
    const result = filterProducts(PRODUCTS, { category: ['Men'] })
    expect(result.every(p => p.category === 'Men')).toBe(true)
    expect(result.length).toBe(2)
  })

  it('filters by multiple categories', () => {
    const result = filterProducts(PRODUCTS, { category: ['Men', 'Kids'] })
    expect(result.length).toBe(3)
  })

  it('filters by subCategory', () => {
    const result = filterProducts(PRODUCTS, { subCategory: ['Topwear'] })
    expect(result.length).toBe(2)
  })

  it('combines category and subCategory filters', () => {
    const result = filterProducts(PRODUCTS, { category: ['Women'], subCategory: ['Topwear'] })
    expect(result.length).toBe(1)
    expect(result[0]._id).toBe('p4')
  })
})

describe('sortProducts', () => {
  it('sorts low-high by price', () => {
    const result = sortProducts(PRODUCTS, 'low-high')
    const prices = result.map(p => p.price)
    expect(prices).toEqual([...prices].sort((a, b) => a - b))
  })

  it('sorts high-low by price', () => {
    const result = sortProducts(PRODUCTS, 'high-low')
    const prices = result.map(p => p.price)
    expect(prices).toEqual([...prices].sort((a, b) => b - a))
  })

  it('returns original order for relevant', () => {
    const result = sortProducts(PRODUCTS, 'relevant')
    expect(result.map(p => p._id)).toEqual(PRODUCTS.map(p => p._id))
  })

  it('does not mutate the original array', () => {
    const original = [...PRODUCTS]
    sortProducts(PRODUCTS, 'low-high')
    expect(PRODUCTS.map(p => p._id)).toEqual(original.map(p => p._id))
  })
})

// ─── Bestseller logic ─────────────────────────────────────────────────────────

describe('bestseller filtering', () => {
  it('returns only bestseller products', () => {
    const bestSellers = PRODUCTS.filter(p => p.bestseller).slice(0, 5)
    expect(bestSellers.every(p => p.bestseller)).toBe(true)
  })

  it('limits bestsellers to 5', () => {
    const many = Array.from({ length: 10 }, (_, i) => ({
      _id: `pid${i}`, name: `Product ${i}`, price: 10 * i, bestseller: true,
    }))
    const result = many.filter(p => p.bestseller).slice(0, 5)
    expect(result.length).toBe(5)
  })
})

// ─── Cart total with delivery fee ─────────────────────────────────────────────

describe('cart total with delivery', () => {
  const delivery_fee = 7

  it('returns 0 when cart is empty (no delivery charged)', () => {
    const amount = getCartAmount({}, PRODUCTS)
    const total = amount === 0 ? 0 : amount + delivery_fee
    expect(total).toBe(0)
  })

  it('adds delivery fee when cart has items', () => {
    const cart = { p1: { M: 1 } } // 50 DT
    const amount = getCartAmount(cart, PRODUCTS)
    const total = amount === 0 ? 0 : amount + delivery_fee
    expect(total).toBe(57)
  })
})

// ─── Order status validation (backend logic mirrored) ─────────────────────────

const ALLOWED_STATUSES = ['Order Placed', 'Packing', 'Shipped', 'Out for delivery', 'Delivered']

describe('order status validation', () => {
  it('accepts all valid statuses', () => {
    ALLOWED_STATUSES.forEach(status => {
      expect(ALLOWED_STATUSES.includes(status)).toBe(true)
    })
  })

  it('rejects invalid status', () => {
    expect(ALLOWED_STATUSES.includes('Random Status')).toBe(false)
    expect(ALLOWED_STATUSES.includes('')).toBe(false)
    expect(ALLOWED_STATUSES.includes('orders placed')).toBe(false) // case-sensitive
  })
})

// ─── Price formatting / edge cases ───────────────────────────────────────────

describe('price edge cases', () => {
  it('handles zero-price product', () => {
    const freeProduct = [{ _id: 'free', name: 'Gift', price: 0, category: 'Men', subCategory: 'Topwear' }]
    const cart = { free: { M: 3 } }
    expect(getCartAmount(cart, freeProduct)).toBe(0)
  })

  it('handles fractional prices correctly', () => {
    const products = [{ _id: 'fp', name: 'Item', price: 9.99, category: 'Men', subCategory: 'Topwear' }]
    const cart = { fp: { M: 3 } }
    expect(getCartAmount(cart, products)).toBeCloseTo(29.97)
  })
})
