import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import React from 'react'
import { ShopContext } from '../context/shopContextInstance'
import ProductItem from '../components/ProductItem'
import SearchBar from '../components/SearchBar'
import Navbar from '../components/Navbar'
import Collection from '../pages/Collection'
import Cart from '../pages/Cart'
import Login from '../pages/Login'
import Product from '../pages/Product'
import PlaceOrder from '../pages/PlaceOrder'

const SAMPLE_PRODUCTS = [
  { _id: 'p1', name: 'Chemise Blanche', description: 'Coton premium', price: 85, category: 'Men', subCategory: 'Topwear', sizes: ['M', 'L'], image: ['img1.png', 'img1b.png'], bestseller: true },
  { _id: 'p2', name: 'Pantalon Noir', description: 'Coupe droite', price: 120, category: 'Women', subCategory: 'Bottomwear', sizes: ['S', 'M'], image: ['img2.png'], bestseller: false },
  { _id: 'p3', name: 'Manteau Enfant', description: 'Chaud pour hiver', price: 150, category: 'Kids', subCategory: 'Winterwear', sizes: ['S'], image: ['img3.png'], bestseller: false },
]

function makeCtx(overrides = {}) {
  return {
    products: SAMPLE_PRODUCTS,
    currency: 'DT',
    delivery_fee: 7,
    search: '',
    setSearch: vi.fn(),
    showSearch: false,
    setShowSearch: vi.fn(),
    cartItems: {},
    addToCart: vi.fn(),
    getCartCount: () => 0,
    updateQuantity: vi.fn(),
    getCartAmount: () => 0,
    navigate: vi.fn(),
    backendUrl: 'http://localhost:4000',
    token: '',
    setToken: vi.fn(),
    setCartItems: vi.fn(),
    ...overrides,
  }
}

describe('ProductItem component', () => {
  it('renders product name, price, and link with accessible alt text', () => {
    render(
      <MemoryRouter>
        <ShopContext.Provider value={makeCtx()}>
          <ProductItem id="p1" image={['img1.png']} name="Chemise Blanche" price={85} />
        </ShopContext.Provider>
      </MemoryRouter>
    )
    expect(screen.getByText('Chemise Blanche')).toBeInTheDocument()
    expect(screen.getByText(/85 DT/)).toBeInTheDocument()
    expect(screen.getByAltText('Chemise Blanche')).toBeInTheDocument()
    expect(screen.getByRole('link')).toHaveAttribute('href', '/product/p1')
  })
})

describe('Navbar component', () => {
  it('displays cart count badge and navigation links', () => {
    render(
      <MemoryRouter>
        <ShopContext.Provider value={makeCtx({ getCartCount: () => 3 })}>
          <Navbar />
        </ShopContext.Provider>
      </MemoryRouter>
    )
    expect(screen.getByText('3')).toBeInTheDocument()
    expect(screen.getAllByText('ACCUEIL').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('COLLECTION').length).toBeGreaterThanOrEqual(1)
  })
})

describe('SearchBar component', () => {
  it('does not render on / even when showSearch is true', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <ShopContext.Provider value={makeCtx({ showSearch: true })}>
          <SearchBar />
        </ShopContext.Provider>
      </MemoryRouter>
    )
    expect(screen.queryByPlaceholderText(/Rechercher/i)).not.toBeInTheDocument()
  })

  it('renders on /collection when showSearch is true', () => {
    render(
      <MemoryRouter initialEntries={['/collection']}>
        <ShopContext.Provider value={makeCtx({ showSearch: true })}>
          <SearchBar />
        </ShopContext.Provider>
      </MemoryRouter>
    )
    expect(screen.getByPlaceholderText(/Rechercher/i)).toBeInTheDocument()
  })
})

describe('Collection page', () => {
  it('filters by category and sorts by price', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <ShopContext.Provider value={makeCtx()}>
          <Collection />
        </ShopContext.Provider>
      </MemoryRouter>
    )

    expect(screen.getByText('Chemise Blanche')).toBeInTheDocument()
    expect(screen.getByText('Pantalon Noir')).toBeInTheDocument()

    await user.click(screen.getByLabelText('Hommes'))
    expect(screen.getByText('Chemise Blanche')).toBeInTheDocument()
    expect(screen.queryByText('Pantalon Noir')).not.toBeInTheDocument()

    await user.click(screen.getByLabelText('Hommes'))
    await user.selectOptions(screen.getByLabelText('Trier les produits'), 'high-low')
    const links = screen.getAllByRole('link')
    expect(links[0]).toHaveAttribute('href', '/product/p3')
  })
})

describe('Product page', () => {
  it('selects size and calls addToCart', async () => {
    const user = userEvent.setup()
    const addToCart = vi.fn()
    render(
      <MemoryRouter initialEntries={['/product/p1']}>
        <ShopContext.Provider value={makeCtx({ addToCart })}>
          <Routes>
            <Route path="/product/:productId" element={<Product />} />
          </Routes>
        </ShopContext.Provider>
      </MemoryRouter>
    )

    expect(screen.getByRole('heading', { name: 'Chemise Blanche' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'L' }))
    await user.click(screen.getByRole('button', { name: /AJOUTER AU PANIER/i }))
    expect(addToCart).toHaveBeenCalledWith('p1', 'L')
  })
})

describe('Cart page', () => {
  it('renders empty state when cart has no items', () => {
    render(
      <MemoryRouter>
        <ShopContext.Provider value={makeCtx()}>
          <Cart />
        </ShopContext.Provider>
      </MemoryRouter>
    )
    expect(screen.getByText(/Votre panier est vide/i)).toBeInTheDocument()
  })

  it('renders cart item and allows deleting', async () => {
    const user = userEvent.setup()
    const updateQuantity = vi.fn()
    render(
      <MemoryRouter>
        <ShopContext.Provider value={makeCtx({
          cartItems: { p1: { M: 2 } },
          getCartAmount: () => 170,
          updateQuantity,
        })}>
          <Cart />
        </ShopContext.Provider>
      </MemoryRouter>
    )
    expect(screen.getByText('Chemise Blanche')).toBeInTheDocument()
    await user.click(screen.getByLabelText(/Supprimer Chemise Blanche/i))
    expect(updateQuantity).toHaveBeenCalledWith('p1', 'M', 0)
  })
})

describe('PlaceOrder page', () => {
  it('redirects unauthenticated user to /login on submit', async () => {
    const user = userEvent.setup()
    const navigate = vi.fn()
    render(
      <MemoryRouter>
        <ShopContext.Provider value={makeCtx({ navigate, token: '' })}>
          <PlaceOrder />
        </ShopContext.Provider>
      </MemoryRouter>
    )

    await user.type(screen.getByPlaceholderText('Prénom'), 'Sami')
    await user.type(screen.getByPlaceholderText('Nom'), 'Ben')
    await user.type(screen.getByPlaceholderText('Adresse e-mail'), 'sami@test.com')
    await user.type(screen.getByPlaceholderText('Rue'), '12 Rue Habib Bourguiba')
    await user.type(screen.getByPlaceholderText('Ville'), 'Tunis')
    await user.type(screen.getByPlaceholderText(/État/i), 'Tunis')
    await user.type(screen.getByPlaceholderText('Code postal'), '1000')
    await user.type(screen.getByPlaceholderText('Pays'), 'Tunisie')
    await user.type(screen.getByPlaceholderText('Téléphone'), '55555258')

    await user.click(screen.getByRole('button', { name: /PASSER LA COMMANDE/i }))
    expect(navigate).toHaveBeenCalledWith('/login')
  })
})

describe('Login page', () => {
  it('toggles between Login and Sign Up modes', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <ShopContext.Provider value={makeCtx()}>
          <Routes>
            <Route path="/" element={<Login />} />
          </Routes>
        </ShopContext.Provider>
      </MemoryRouter>
    )
    expect(screen.queryByPlaceholderText('Nom')).not.toBeInTheDocument()
    await user.click(screen.getByText(/Créer un compte/i))
    expect(screen.getByPlaceholderText('Nom')).toBeInTheDocument()
  })
})
