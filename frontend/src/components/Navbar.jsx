import React, { useContext, useState } from 'react'
import { assets } from '../assets/assets'
import { Link, NavLink } from 'react-router-dom'
import { ShopContext } from '../context/shopContextInstance'

const Navbar = () => {
  const [visible, setVisible] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const {
    setShowSearch,
    getCartCount,
    navigate,
    token,
    setToken,
    setCartItems
  } = useContext(ShopContext)

  const logout = () => {
    setProfileOpen(false)
    navigate('/login')
    setToken('')
    setCartItems({})
    localStorage.removeItem('token')
  }

  return (
    <header className="flex items-center justify-between py-5 font-medium">
      <Link to="/" aria-label="Accueil Columba">
        <img src={assets.logo} className="w-28 sm:w-36 h-auto" alt="Columba Logo" />
      </Link>

      <nav aria-label="Navigation principale">
        <ul className="hidden sm:flex gap-5 text-sm text-gray-700">
          <NavLink to="/" className="flex flex-col items-center gap-1">
            <span>ACCUEIL</span>
            <hr className="w-2/4 border-none h-[1.5px] bg-gray-700 hidden" />
          </NavLink>

          <NavLink to="/collection" className="flex flex-col items-center gap-1">
            <span>COLLECTION</span>
            <hr className="w-2/4 border-none h-[1.5px] bg-gray-700 hidden" />
          </NavLink>

          <NavLink to="/about" className="flex flex-col items-center gap-1">
            <span>À PROPOS</span>
            <hr className="w-2/4 border-none h-[1.5px] bg-gray-700 hidden" />
          </NavLink>

          <NavLink to="/contact" className="flex flex-col items-center gap-1">
            <span>CONTACT</span>
            <hr className="w-2/4 border-none h-[1.5px] bg-gray-700 hidden" />
          </NavLink>
        </ul>
      </nav>

      <div className="flex items-center gap-5 sm:gap-6">
        <button
          type="button"
          onClick={() => {
            setShowSearch(true)
            navigate('/collection')
          }}
          className="cursor-pointer p-1"
          aria-label="Ouvrir la recherche"
        >
          <img src={assets.search} className="w-5 h-5" alt="" aria-hidden="true" />
        </button>

        {/* Profile Dropdown */}
        <div className="group relative">
          <button
            type="button"
            onClick={() => (token ? setProfileOpen((prev) => !prev) : navigate('/login'))}
            className="cursor-pointer p-1 flex items-center"
            aria-label={token ? 'Menu du profil' : 'Se connecter'}
            aria-expanded={token ? profileOpen : undefined}
          >
            <img src={assets.profile} className="w-5 h-5" alt="" aria-hidden="true" />
          </button>

          {token && (
            <div className={`${profileOpen ? 'block' : 'hidden'} group-hover:block absolute right-0 pt-3 z-40`}>
              <div className="flex flex-col gap-2 w-40 py-3 px-4 bg-slate-100 text-gray-600 rounded shadow-sm border border-gray-200 text-sm">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false)
                    navigate('/orders')
                  }}
                  className="text-left cursor-pointer hover:text-black"
                >
                  Commandes
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="text-left cursor-pointer hover:text-black"
                >
                  Déconnexion
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Cart */}
        <Link to="/cart" className="relative p-1" aria-label={`Panier (${getCartCount()} articles)`}>
          <img src={assets.bag} className="w-5 h-5 min-w-5" alt="" aria-hidden="true" />
          <span className="absolute right-0 bottom-0 w-4 text-center leading-4 bg-black text-white aspect-square rounded-full text-[9px]">
            {getCartCount()}
          </span>
        </Link>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setVisible(true)}
          className="cursor-pointer p-1 sm:hidden"
          aria-label="Ouvrir le menu"
          aria-expanded={visible}
        >
          <img src={assets.menuLine} className="w-5 h-5" alt="" aria-hidden="true" />
        </button>

        {/* Mobile Sidebar */}
        <div
          className={`fixed top-0 right-0 h-full w-full bg-white z-50
          transform transition-transform duration-300
          ${visible ? 'translate-x-0' : 'translate-x-full pointer-events-none'}
          sm:hidden`}
          aria-hidden={!visible}
        >
          <div className="flex flex-col text-gray-600">
            <button
              type="button"
              onClick={() => setVisible(false)}
              className="flex items-center gap-4 p-4 cursor-pointer text-left"
            >
              <img className="h-3 rotate-90" src={assets.arrowRight} alt="" aria-hidden="true" />
              <span>Retour</span>
            </button>

            <NavLink onClick={() => setVisible(false)} className="py-3 pl-6 border-b border-gray-200" to="/">
              ACCUEIL
            </NavLink>
            <NavLink onClick={() => setVisible(false)} className="py-3 pl-6 border-b border-gray-200" to="/collection">
              COLLECTION
            </NavLink>
            <NavLink onClick={() => setVisible(false)} className="py-3 pl-6 border-b border-gray-200" to="/about">
              À PROPOS
            </NavLink>
            <NavLink onClick={() => setVisible(false)} className="py-3 pl-6 border-b border-gray-200" to="/contact">
              CONTACT
            </NavLink>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Navbar
