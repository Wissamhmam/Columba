import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import React, { useContext } from 'react'
import axios from 'axios'
import ShopContextProvider from '../context/ShopContext'
import { ShopContext } from '../context/shopContextInstance'
import Home from '../pages/Home'
import Orders from '../pages/Orders'
import About from '../pages/About'
import Contact from '../pages/Contact'

vi.mock('axios')

const MOCK_PRODUCTS = [
  { _id: 'p1', name: 'Chemise Lin', price: 90, category: 'Men', subCategory: 'Topwear', sizes: ['M', 'L'], image: ['img1.webp'], bestseller: true },
  { _id: 'p2', name: 'Robe Été', price: 110, category: 'Women', subCategory: 'Topwear', sizes: ['S', 'M'], image: ['img2.webp'], bestseller: true },
]

function ContextHarness() {
  const ctx = useContext(ShopContext)
  return (
    <div>
      <span data-testid="count">{ctx.getCartCount()}</span>
      <span data-testid="amount">{ctx.getCartAmount()}</span>
      <span data-testid="products">{ctx.products.length}</span>
      <button onClick={() => ctx.addToCart('p1', 'M')}>Add M</button>
      <button onClick={() => ctx.addToCart('p1', '')}>Add No Size</button>
      <button onClick={() => ctx.updateQuantity('p1', 'M', 4)}>Set 4</button>
      <button onClick={() => ctx.updateQuantity('p1', 'M', 0)}>Remove M</button>
    </div>
  )
}

describe('ShopContextProvider integration', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    axios.get.mockResolvedValue({ data: { success: true, products: MOCK_PRODUCTS } })
    axios.post.mockResolvedValue({ data: { success: true, cartData: {} } })
  })

  it('loads products and manages guest cart state with localStorage', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <ShopContextProvider>
          <ContextHarness />
        </ShopContextProvider>
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByTestId('products').textContent).toBe('2')
    })

    await user.click(screen.getByText('Add No Size'))
    expect(screen.getByTestId('count').textContent).toBe('0')

    await user.click(screen.getByText('Add M'))
    expect(screen.getByTestId('count').textContent).toBe('1')
    expect(screen.getByTestId('amount').textContent).toBe('90')

    await user.click(screen.getByText('Set 4'))
    expect(screen.getByTestId('count').textContent).toBe('4')
    expect(screen.getByTestId('amount').textContent).toBe('360')

    const saved = JSON.parse(localStorage.getItem('cart'))
    expect(saved).toEqual({ p1: { M: 4 } })

    await user.click(screen.getByText('Remove M'))
    expect(screen.getByTestId('count').textContent).toBe('0')
  })

  it('hydrates cart from backend when token exists and syncs addToCart / updateQuantity', async () => {
    localStorage.setItem('token', 'user-jwt')
    axios.post
      .mockResolvedValueOnce({ data: { success: true, cartData: { p2: { S: 2 } } } })
      .mockResolvedValue({ data: { success: true } })

    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <ShopContextProvider>
          <ContextHarness />
        </ShopContextProvider>
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByTestId('count').textContent).toBe('2')
      expect(screen.getByTestId('amount').textContent).toBe('220')
    })

    await user.click(screen.getByText('Add M'))
    expect(axios.post).toHaveBeenCalledWith(
      expect.stringContaining('/api/cart/add'),
      { itemId: 'p1', size: 'M' },
      { headers: { token: 'user-jwt' } }
    )

    await user.click(screen.getByText('Set 4'))
    expect(axios.post).toHaveBeenCalledWith(
      expect.stringContaining('/api/cart/update'),
      { itemId: 'p1', size: 'M', quantity: 4 },
      { headers: { token: 'user-jwt' } }
    )
  })
})

describe('Storefront pages smoke & Orders integration', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    axios.get.mockResolvedValue({ data: { success: true, products: MOCK_PRODUCTS } })
  })

  it('renders Home with Hero, LatestCollection, BestSeller, OurPolicy, NewsletterBox, and Footer', async () => {
    render(
      <MemoryRouter>
        <ShopContextProvider>
          <Home />
        </ShopContextProvider>
      </MemoryRouter>
    )

    expect(screen.getByText('Takes Flight')).toBeInTheDocument()
    await waitFor(() => {
      expect(screen.getAllByText('Chemise Lin').length).toBeGreaterThanOrEqual(1)
      expect(screen.getAllByText('Robe Été').length).toBeGreaterThanOrEqual(1)
    })
  })

  it('renders Orders page with user orders from API', async () => {
    localStorage.setItem('token', 'user-jwt')
    axios.post.mockImplementation((url) => {
      if (url.includes('/api/order/userorders')) {
        return Promise.resolve({
          data: {
            success: true,
            orders: [
              {
                _id: 'o1',
                status: 'Shipped',
                payment: false,
                paymentMethod: 'COD',
                date: Date.now(),
                items: [{ name: 'Chemise Lin', price: 90, quantity: 1, size: 'M', image: ['img1.webp'] }],
              },
            ],
          },
        })
      }
      return Promise.resolve({ data: { success: true, cartData: {} } })
    })

    render(
      <MemoryRouter>
        <ShopContextProvider>
          <Orders />
        </ShopContextProvider>
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('Chemise Lin')).toBeInTheDocument()
      expect(screen.getByText('Shipped')).toBeInTheDocument()
    })
  })

  it('renders About and Contact pages cleanly', () => {
    render(
      <MemoryRouter>
        <About />
        <Contact />
      </MemoryRouter>
    )
    expect(screen.getAllByText(/Notre mission/i).length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText(/Notre boutique/i)).toBeInTheDocument()
  })
})
