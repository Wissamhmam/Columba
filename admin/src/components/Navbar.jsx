import React from 'react'
import { assets } from '../assets/assets'

const Navbar = ({ setToken }) => {
  return (
    <nav className='flex items-center py-2 px-[4%] justify-between' aria-label='Navigation admin'>
      <img className='w-[max(10%,150px)]' src={assets.logo} alt="Columba Admin" />
      <button
        onClick={() => {
          setToken('')
          localStorage.removeItem('token')
        }}
        className='bg-gray-700 text-white px-5 py-2 sm:px-7 sm:py-2 rounded-full text-xs sm:text-sm hover:bg-gray-900 transition-colors'
      >
        Déconnexion
      </button>
    </nav>
  )
}

export default Navbar
