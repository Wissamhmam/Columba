import React, { useContext } from 'react'
import { ShopContext } from '../context/shopContextInstance'
import { Link } from 'react-router-dom';

const ProductItem = ({ id, image, name, price }) => {
  const { currency } = useContext(ShopContext);
  return (
    <Link className='text-gray-700 cursor-pointer items-center group' to={`/product/${id}`}>
      <div className='overflow-hidden aspect-[4/5] bg-gray-50'>
        <img
          className='w-full h-full object-cover group-hover:scale-110 transition ease-in-out duration-300'
          src={image[0]}
          alt={name}
          loading='lazy'
          decoding='async'
        />
      </div>
      <p className='pt-3 pb-1 text-sm'>{name}</p>
      <p className='text-sm font-semibold'>{price} {currency}</p>
    </Link>
  )
}

export default ProductItem
