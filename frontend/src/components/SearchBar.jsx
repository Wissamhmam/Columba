import React, { useContext } from 'react'
import { ShopContext } from '../context/shopContextInstance';
import { assets } from '../assets/assets';
import { useLocation } from 'react-router-dom';

const SearchBar = () => {
  const { search, setSearch, showSearch, setShowSearch } = useContext(ShopContext);
  const location = useLocation();

  const isOnCollection = location.pathname.includes('collection');
  const visible = showSearch && isOnCollection;

  return visible ? (
    <div className='border-t border-b bg-white text-center border-gray-100'>
      <div className='inline-flex items-center justify-center border border-gray-400 px-5 py-2 my-5 mx-3 rounded-full w-3/4 sm:w-1/2'>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className='flex-1 outline-none bg-inherit text-sm'
          type="text"
          placeholder='Rechercher...'
          aria-label='Rechercher des produits'
        />
        <img className='w-4' src={assets.search} alt="Rechercher" />
      </div>

      <button
        onClick={() => setShowSearch(false)}
        className='inline cursor-pointer ml-2'
        aria-label='Fermer la recherche'
      >
        <img className='inline w-3' src={assets.close} alt="Fermer" />
      </button>
    </div>
  ) : null;
};

export default SearchBar;
