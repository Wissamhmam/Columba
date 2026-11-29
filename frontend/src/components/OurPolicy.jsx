import React from 'react'
import { assets } from '../assets/assets'

const OurPolicy = () => {
  return (
    <div className='flex flex-col sm:flex-row justify-around gap-12 sm:gap-2 text-center py-20 text-xs sm:text-sm md:text-base text-gray-700'>
          <div>
            <img src={assets.delivery} className='w-12 m-auto mb-5' alt="" />
            <p className='font-semibold' >Livraison en 48H</p>
            <p className='text-gray-400'>Service de livraison rapide est disponible partout en Tunisie</p>
        </div>
        <div>
            <img src={assets.pay} className='w-12 m-auto mb-5' alt="" />
            <p className='font-semibold' >Paiement à la livraison</p>
            <p className='text-gray-400'>Le paiement s'effectue uniquement à la réception de votre commande</p>
        </div>
              <div>
            <img src={assets.support} className='w-12 m-auto mb-5' alt="" />
            <p className='font-semibold' >Service Client</p>
            <p className='text-gray-400'>disponible pour répondre à vos questions tous les jours de la semaine</p>
        </div>
                
          
      
      
    </div>
  )
}

export default OurPolicy
