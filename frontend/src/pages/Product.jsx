import React, { useContext, useMemo } from 'react'
import { ShopContext } from '../context/shopContextInstance'
import { useParams } from 'react-router-dom'
import { assets } from '../assets/assets'
import RelatedProducts from '../components/RelatedProducts'
import { useState } from 'react'

const Product = () => {
  const { productId } = useParams()
  const { products, currency, addToCart } = useContext(ShopContext)
  const [size, setSize] = useState('')

  const productData = useMemo(
    () => products.find(item => item._id === productId) || null,
    [products, productId]
  )

  const [image, setImage] = useState('')
  const displayImage = image || productData?.image?.[0] || ''

  if (!productData) {
    return <div className='min-h-[60vh] flex items-center justify-center text-gray-400'>Chargement...</div>
  }

  return (
    <div className='border-t-2 border-gray-200 pt-10 transition-opacity ease-in duration-500 opacity-100'>
      <div className='flex gap-12 sm:gap-12 flex-col sm:flex-row'>
        {/* Product images */}
        <div className='flex-1 flex flex-col-reverse gap-3 sm:flex-row'>
          <div className='flex flex-row sm:flex-col overflow-x-auto sm:overflow-y-scroll justify-center gap-1 sm:justify-normal sm:w-[18.7%] w-full'>
            {productData.image.map((item, index) => (
              <img
                key={index}
                onClick={() => setImage(item)}
                src={item}
                className='w-[24%] sm:w-full sm:mb-3 flex-shrink-0 cursor-pointer'
                alt={`${productData.name} - vue ${index + 1}`}
              />
            ))}
          </div>

          <div className='w-full sm:w-[80%]'>
            <img className='w-full h-auto' src={displayImage} alt={productData.name} />
          </div>
        </div>

        {/* Product info */}
        <div className='flex-1'>
          <h1 className='font-medium text-2xl mt-2'>{productData.name}</h1>

          <div className='flex items-center gap-1 mt-2' aria-label='Note : 4 étoiles sur 5'>
            {[1,2,3,4].map(i => <img key={i} src={assets.star} className='w-3' alt='étoile' />)}
            <img src={assets.star1} className='w-3' alt='demi-étoile' />
            <p className='pl-2'>(122)</p>
          </div>

          <p className='mt-5 text-3xl font-medium'>
            {productData.price} {currency}
          </p>

          <p className='mt-5 text-gray-500 md:w-4/5'>
            {productData.description}
          </p>

          <div className='flex flex-col gap-4 my-8'>
            <p>Sélectionner la taille</p>
            <div className='flex gap-2' role='group' aria-label='Sélecteur de taille'>
              {productData.sizes.map((item, index) => (
                <button
                  key={index}
                  onClick={() => setSize(item)}
                  className={`border border-gray-100 py-2 px-4 bg-gray-100 ${item === size ? 'border-orange-500 ring-2 ring-orange-400' : ''}`}
                  aria-pressed={item === size}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => addToCart(productData._id, size)}
            className='bg-black text-white px-8 py-3 text-sm active:bg-gray-700 hover:bg-gray-800 transition-colors'
          >
            AJOUTER AU PANIER
          </button>

          <hr className='mt-8 sm:w-4/5 border-gray-200' />

          <div className='text-sm text-gray-500 mt-5 flex flex-col gap-1'>
            <p>Produit 100 % original et authentique.</p>
            <p>Le paiement à la livraison est disponible pour ce produit.</p>
          </div>
        </div>
      </div>

      {/* Description and reviews */}
      <div className='mt-20'>
        <div className='flex'>
          <b className='border px-5 py-3 text-sm'>Description</b>
          <p className='border px-5 py-3 text-sm'>Avis (122)</p>
        </div>

        <div className='flex flex-col gap-4 border px-6 py-6 text-sm text-gray-500'>
          <p>
            Ce produit est conçu pour offrir une qualité supérieure, un confort
            optimal et une durabilité exceptionnelle. Il s&apos;adapte parfaitement
            à une utilisation quotidienne tout en conservant un style moderne
            et élégant.
          </p>
          <p>
            Fabriqué à partir de matériaux soigneusement sélectionnés, il garantit
            une excellente finition et une expérience utilisateur fiable. Idéal
            pour ceux qui recherchent performance, esthétique et rapport
            qualité-prix.
          </p>
        </div>
      </div>

      <RelatedProducts
        category={productData.category}
        subCategory={productData.subCategory}
      />
    </div>
  )
}

export default Product
