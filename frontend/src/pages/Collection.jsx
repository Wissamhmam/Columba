import React, { useContext, useState, useMemo, useCallback } from 'react'
import { ShopContext } from '../context/shopContextInstance'
import { assets } from '../assets/assets'
import Title from '../components/Title'
import ProductItem from '../components/ProductItem'

const Collection = () => {
  const { products, search, showSearch } = useContext(ShopContext);
  const [showFilter, setShowFilter] = useState(false);
  const [category, setCategory] = useState([]);
  const [subCategory, setSubCategory] = useState([]);
  const [sortType, setSortType] = useState('relevant');

  const toggleCategory = useCallback((e) => {
    const val = e.target.value;
    setCategory(prev =>
      prev.includes(val) ? prev.filter(item => item !== val) : [...prev, val]
    );
  }, []);

  const toggleSubCategory = useCallback((e) => {
    const val = e.target.value;
    setSubCategory(prev =>
      prev.includes(val) ? prev.filter(item => item !== val) : [...prev, val]
    );
  }, []);

  const filterProducts = useMemo(() => {
    let result = [...products];

    if (showSearch && search) {
      result = result.filter(item => item.name.toLowerCase().includes(search.toLowerCase()));
    }
    if (category.length > 0) {
      result = result.filter(item => category.includes(item.category));
    }
    if (subCategory.length > 0) {
      result = result.filter(item => subCategory.includes(item.subCategory));
    }

    switch (sortType) {
      case 'low-high':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'high-low':
        result.sort((a, b) => b.price - a.price);
        break;
      default:
        // 'relevant' — keep natural order
        break;
    }

    return result;
  }, [products, search, showSearch, category, subCategory, sortType]);

  return (
    <div className="flex flex-col sm:flex-row gap-1 pt-10 border-top">

      {/* LEFT FILTERS */}
      <div className="min-w-60">
        <p
          onClick={() => setShowFilter(!showFilter)}
          className="my-2 text-xl flex items-center cursor-pointer gap-2"
          role="button"
          aria-expanded={showFilter}
          aria-controls="filter-panel"
        >
          FILTRES
          <img
            className={`h-3 sm:hidden ${showFilter ? 'rotate-90' : ''}`}
            src={assets.down}
            alt=""
            aria-hidden="true"
          />
        </p>

        {/* Category Filter */}
        <div
          id="filter-panel"
          className={`border border-gray-300 pl-5 py-3 mt-6 ${showFilter ? '' : 'hidden'} sm:block`}
        >
          <p className="mb-3 text-sm font-medium">CATÉGORIES</p>
          <div className="flex flex-col gap-2 text-sm font-light text-gray-700">
            <label className="flex gap-2">
              <input className="w-3" type="checkbox" value='Men' onChange={toggleCategory} /> Hommes
            </label>
            <label className="flex gap-2">
              <input className="w-3" type="checkbox" value='Women' onChange={toggleCategory} /> Femmes
            </label>
            <label className="flex gap-2">
              <input className="w-3" type="checkbox" value='Kids' onChange={toggleCategory} /> Enfants
            </label>
          </div>
        </div>

        {/* Type Filter */}
        <div className={`border border-gray-300 pl-5 py-3 my-5 ${showFilter ? '' : 'hidden'} sm:block`}>
          <p className="mb-3 text-sm font-medium">TYPE</p>
          <div className="flex flex-col gap-2 text-sm font-light text-gray-700">
            <label className="flex gap-2">
              <input className="w-3" type="checkbox" value='Topwear' onChange={toggleSubCategory} /> Hauts
            </label>
            <label className="flex gap-2">
              <input className="w-3" type="checkbox" value='Bottomwear' onChange={toggleSubCategory} /> Bas
            </label>
            <label className="flex gap-2">
              <input className="w-3" type="checkbox" value='Winterwear' onChange={toggleSubCategory} /> Vêtements d&apos;hiver
            </label>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE: PRODUCTS + SORT */}
      <div className="flex-1">
        <div className="flex justify-between text-base sm:text-2xl mb-4">
          <Title text1="TOUTES LES" text2=" COLLECTIONS" />
          <select
            onChange={(e) => setSortType(e.target.value)}
            className="border-2 border-gray-300 text-sm px-2"
            aria-label="Trier les produits"
          >
            <option value="relevant">Trier par : Pertinence</option>
            <option value="low-high">Trier par : Prix croissant</option>
            <option value="high-low">Trier par : Prix décroissant</option>
          </select>
        </div>

        {filterProducts.length === 0 ? (
          <p className="text-gray-500 mt-8">Aucun produit trouvé.</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filterProducts.map((item) => (
              <ProductItem
                key={item._id}
                id={item._id}
                image={item.image}
                name={item.name}
                price={item.price}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Collection
