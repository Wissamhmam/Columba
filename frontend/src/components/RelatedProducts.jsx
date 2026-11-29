import React, { useContext, useMemo } from 'react'
import { ShopContext } from '../context/shopContextInstance'
import Title from './Title'
import ProductItem from './ProductItem'

const RelatedProducts = ({ category, subCategory }) => {
  const { products } = useContext(ShopContext)

  const related = useMemo(() => {
    if (products.length === 0) return []
    return products
      .filter(item => item.category === category && item.subCategory === subCategory)
      .slice(0, 5)
  }, [products, category, subCategory])

  return (
    <div className="my-24">
      <div className="text-center text-3xl py-2">
        <Title text1="PRODUITS " text2="SIMILAIRES" />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 gap-y-6">
        {related.map((item) => (
          <ProductItem
            key={item._id}
            id={item._id}
            image={item.image}
            name={item.name}
            price={item.price}
          />
        ))}
      </div>
    </div>
  )
}

export default RelatedProducts
