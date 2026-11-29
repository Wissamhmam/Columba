import React, { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import { backendUrl, currency } from '../constants'
import { toast } from 'react-toastify'

const List = ({ token }) => {
  const [list, setList] = useState([])

  const fetchList = useCallback(async () => {
    try {
      const response = await axios.get(backendUrl + '/api/product/list')
      if (response.data.success) {
        setList(response.data.products)
      } else {
        toast.error(response.data.message)
      }
    } catch (error) {
      console.error(error)
      toast.error(error.message)
    }
  }, [])

  const removeProduct = async (id) => {
    try {
      const response = await axios.post(
        backendUrl + '/api/product/remove',
        { id },
        { headers: { token } }
      )
      if (response.data.success) {
        toast.success(response.data.message)
        await fetchList()
      } else {
        toast.error(response.data.message)
      }
    } catch (error) {
      console.error(error)
      toast.error(error.message)
    }
  }

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const response = await axios.get(backendUrl + '/api/product/list')
        if (!cancelled) {
          if (response.data.success) {
            setList(response.data.products)
          } else {
            toast.error(response.data.message)
          }
        }
      } catch (error) {
        if (!cancelled) {
          console.error(error)
          toast.error(error.message)
        }
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <>
      <p className='mb-2 text-lg font-medium'>Tous les produits</p>
      <div>
        <div className='hidden md:grid grid-cols-[1fr_3fr_1fr_1fr_1fr] items-center py-1 px-2 border border-gray-200 bg-gray-100 text-sm font-semibold'>
          <span>Image</span>
          <span>Nom</span>
          <span>Catégorie</span>
          <span>Prix</span>
          <span className='text-center'>Action</span>
        </div>

        {list.length === 0 ? (
          <p className='text-gray-500 mt-4'>Aucun produit trouvé.</p>
        ) : (
          list.map((item) => (
            <div
              className='grid grid-cols-[1fr_3fr_1fr] md:grid-cols-[1fr_3fr_1fr_1fr_1fr] items-center gap-2 py-1 px-2 border border-gray-200 text-sm'
              key={item._id}
            >
              <img className='w-12 h-12 object-cover' src={item.image[0]} alt={item.name} loading='lazy' />
              <p>{item.name}</p>
              <p>{item.category}</p>
              <p>{item.price} {currency}</p>
              <button
                type='button'
                onClick={() => removeProduct(item._id)}
                className='text-right md:text-center text-red-500 hover:text-red-700 font-bold text-lg cursor-pointer'
                aria-label={`Supprimer ${item.name}`}
              >
                ✕
              </button>
            </div>
          ))
        )}
      </div>
    </>
  )
}

export default List
