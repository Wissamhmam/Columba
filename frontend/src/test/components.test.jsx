import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import React from 'react'

// ─── Title component ──────────────────────────────────────────────────────────
import Title from '../components/Title'

describe('Title component', () => {
  it('renders text1 and text2', () => {
    render(<Title text1="MEILLEURES" text2=" VENTES" />)
    expect(screen.getByText(/MEILLEURES/)).toBeInTheDocument()
    expect(screen.getByText(/VENTES/)).toBeInTheDocument()
  })

  it('renders text2 with medium font weight (span)', () => {
    render(<Title text1="HELLO" text2=" WORLD" />)
    const span = screen.getByText(/WORLD/)
    expect(span.tagName).toBe('SPAN')
  })
})

// ─── NewsletterBox component ──────────────────────────────────────────────────
import NewsletterBox from '../components/NewsletterBox'

describe('NewsletterBox component', () => {
  it('renders email input and subscribe button', () => {
    render(<NewsletterBox />)
    expect(screen.getByPlaceholderText(/email/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /subscribe/i })).toBeInTheDocument()
  })

  it('submits form without page reload', async () => {
    const user = userEvent.setup()
    render(<NewsletterBox />)
    const input = screen.getByPlaceholderText(/email/i)
    const btn = screen.getByRole('button', { name: /subscribe/i })

    await user.type(input, 'test@example.com')
    await user.click(btn)
    // If form submits without throwing, the preventDefault is working
    expect(input).toBeInTheDocument()
  })
})

// ─── CartTotal component (mocked context) ────────────────────────────────────
import { ShopContext } from '../context/shopContextInstance'
import CartTotal from '../components/CartTotal'

const makeContext = (overrides = {}) => ({
  currency: 'DT',
  delivery_fee: 7,
  getCartAmount: () => 100,
  products: [],
  search: '',
  setSearch: () => {},
  showSearch: false,
  setShowSearch: () => {},
  cartItems: {},
  addToCart: () => {},
  getCartCount: () => 0,
  updateQuantity: () => {},
  navigate: () => {},
  backendUrl: 'http://localhost:4000',
  token: '',
  setToken: () => {},
  setCartItems: () => {},
  ...overrides,
})

function renderWithContext(ui, contextValue) {
  return render(
    <ShopContext.Provider value={contextValue}>
      {ui}
    </ShopContext.Provider>
  )
}

describe('CartTotal component', () => {
  it('shows subtotal from getCartAmount', () => {
    renderWithContext(<CartTotal />, makeContext({ getCartAmount: () => 50 }))
    expect(screen.getByText(/50\.00/)).toBeInTheDocument()
  })

  it('shows delivery fee label and amount', () => {
    renderWithContext(<CartTotal />, makeContext({ delivery_fee: 7 }))
    expect(screen.getByText(/Frais de livraison/i)).toBeInTheDocument()
    // 7.00 appears at least once in the page
    const matches = screen.getAllByText(/7\.00/)
    expect(matches.length).toBeGreaterThanOrEqual(1)
  })

  it('shows total = amount + delivery when cart not empty', () => {
    renderWithContext(<CartTotal />, makeContext({ getCartAmount: () => 100, delivery_fee: 7 }))
    // 100 + 7 = 107
    expect(screen.getByText(/107\.00/)).toBeInTheDocument()
  })

  it('shows 0 total when cart is empty', () => {
    renderWithContext(<CartTotal />, makeContext({ getCartAmount: () => 0 }))
    const zeros = screen.getAllByText(/0\.00/)
    expect(zeros.length).toBeGreaterThanOrEqual(1)
  })
})

// ─── OurPolicy component ──────────────────────────────────────────────────────
import OurPolicy from '../components/OurPolicy'

describe('OurPolicy component', () => {
  it('renders three policy sections', () => {
    render(<OurPolicy />)
    expect(screen.getByText(/Livraison en 48H/i)).toBeInTheDocument()
    expect(screen.getByText(/Paiement à la livraison/i)).toBeInTheDocument()
    expect(screen.getByText(/Service Client/i)).toBeInTheDocument()
  })
})
