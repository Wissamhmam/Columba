import React from 'react'
import { assets } from '../assets/assets'
import Title from '../components/Title'
import NewsletterBox from '../components/NewsletterBox'

const Contact = () => {
  return (
    <div>
      <div className="text-center text-2xl pt-10 border-t border-gray-200">
        <Title text1="CONTACTEZ-" text2="NOUS" />
      </div>

      <div className="my-10 flex flex-col justify-center md:flex-row gap-10 mb-28">
        <img
          className="w-full md:max-w-[480px]"
          src={assets.contact}
          alt="Contact"
        />

        <div className="flex flex-col justify-center items-start gap-6">
          <p className="font-semibold text-gray-600">Notre boutique</p>

          <p className="text-gray-500">
            56 Rue Mohamed Kacem Chabi <br />
            4250, Tozeur, Tunisie
          </p>

          <p className="text-gray-500">
            Tél : (+216) 55 555 258 <br />
            Email : contact@votreboutique.com
          </p>

          <p className="font-semibold text-xl text-gray-600">
            Carrières chez Columba
          </p>

          <p className="text-gray-500">
            Découvrez nos équipes et les opportunités d’emploi disponibles.
          </p>

          <button className="border border-black px-8 py-4 text-sm hover:bg-black hover:text-white transition-all duration-500">
            Voir les offres
          </button>
        </div>
      </div>

      <NewsletterBox />
    </div>
  )
}

export default Contact
