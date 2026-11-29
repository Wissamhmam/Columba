import React from 'react'
import { Link } from 'react-router-dom'
import { assets } from '../assets/assets'

const Footer = () => {
  return (
    <footer className="mt-40 text-center sm:text-left">
      <div className="flex flex-col sm:grid grid-cols-[3fr_1fr_1fr] gap-14 my-10 text-sm">

        {/* Logo + Description */}
        <div>
          <img
            src={assets.logo1}
            alt="Logo Columba"
            className="mb-4 w-32 mx-auto sm:mx-0"
            loading="lazy"
          />
          <p className="w-full md:w-2/3 text-gray-600">
            Columba — Votre boutique de mode en ligne en Tunisie. Des pièces modernes et durables livrées chez vous en 48H.
          </p>
        </div>

        {/* Company Links */}
        <div>
          <p className="text-xl font-medium mb-5">ENTREPRISE</p>
          <ul className="flex flex-col gap-1 text-gray-600">
            <li><Link to="/" className="hover:text-black">Accueil</Link></li>
            <li><Link to="/collection" className="hover:text-black">Collection</Link></li>
            <li><Link to="/about" className="hover:text-black">À propos</Link></li>
            <li><Link to="/contact" className="hover:text-black">Contact</Link></li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <p className="text-xl font-medium mb-5">CONTACT</p>
          <ul className="flex flex-col gap-1 text-gray-600">
            <li><a href="tel:+21655555258" className="hover:text-black">(+216) 55 555 258</a></li>
            <li><a href="mailto:contact@votreboutique.com" className="hover:text-black">contact@votreboutique.com</a></li>
          </ul>
        </div>

      </div>

      <hr className="border-gray-200" />

      <p className="py-5 text-sm text-center text-gray-600">
        © 2026 Columba — Tous droits réservés
      </p>
    </footer>
  )
}

export default Footer
