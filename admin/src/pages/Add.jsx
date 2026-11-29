import React, { useState } from 'react'
import { assets } from '../assets/assets'
import axios from 'axios'
import { backendUrl } from '../constants'
import { toast } from 'react-toastify'

const Add = ({ token }) => {
  const [image1, setImage1] = useState(null)
  const [image2, setImage2] = useState(null)
  const [image3, setImage3] = useState(null)
  const [image4, setImage4] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [price, setPrice] = useState("")
  const [category, setCategory] = useState("Men")
  const [subCategory, setSubCategory] = useState("Topwear")
  const [bestseller, setBestseller] = useState(false)
  const [sizes, setSizes] = useState([])

  const imageSlots = [
    [image1, setImage1],
    [image2, setImage2],
    [image3, setImage3],
    [image4, setImage4],
  ]

  const onSubmitHandler = async (e) => {
    e.preventDefault()
    if (submitting) return
    setSubmitting(true)
    try {
      const formData = new FormData()
      formData.append("name", name)
      formData.append("description", description)
      formData.append("price", price)
      formData.append("category", category)
      formData.append("subCategory", subCategory)
      formData.append("bestseller", bestseller)
      formData.append("sizes", JSON.stringify(sizes))

      if (image1) formData.append("image1", image1)
      if (image2) formData.append("image2", image2)
      if (image3) formData.append("image3", image3)
      if (image4) formData.append("image4", image4)

      const response = await axios.post(backendUrl + "/api/product/add", formData, {
        headers: { token },
      })

      if (response.data.success) {
        toast.success(response.data.message)
        setName('')
        setDescription('')
        setImage1(null)
        setImage2(null)
        setImage3(null)
        setImage4(null)
        setPrice('')
        setSizes([])
        setBestseller(false)
      } else {
        toast.error(response.data.message)
      }
    } catch (error) {
      console.error(error)
      toast.error(error.response?.data?.message || error.message)
    } finally {
      setSubmitting(false)
    }
  }

  const toggleSize = (size) => {
    setSizes(prev =>
      prev.includes(size) ? prev.filter(item => item !== size) : [...prev, size]
    )
  }

  return (
    <form onSubmit={onSubmitHandler} className='flex flex-col w-full items-start gap-3'>

      {/* Image upload */}
      <div>
        <p className='mb-2'>Télécharger des images</p>
        <div className='flex gap-2'>
          {imageSlots.map(([img, setImg], index) => (
            <label key={index} htmlFor={`image${index + 1}`} className='cursor-pointer'>
              <img
                className='w-20 h-20 object-cover bg-gray-100 border-dashed border border-gray-300'
                src={img ? URL.createObjectURL(img) : assets.upload}
                alt={img ? `Image ${index + 1}` : `Ajouter image ${index + 1}`}
              />
              <input
                type="file"
                id={`image${index + 1}`}
                accept="image/*"
                hidden
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) setImg(file)
                }}
              />
            </label>
          ))}
        </div>
      </div>

      {/* Name */}
      <div className='w-full'>
        <label className='block mb-2' htmlFor="product-name">Nom du produit</label>
        <input
          id="product-name"
          className='w-full max-w-[500px] px-3 py-2'
          type="text"
          placeholder='Saisir le nom ici'
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      {/* Description */}
      <div className='w-full'>
        <label className='block mb-2' htmlFor="product-desc">Description du produit</label>
        <textarea
          id="product-desc"
          className='w-full max-w-[500px] px-3 py-2'
          placeholder='Écrire la description ici'
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          rows={4}
        />
      </div>

      {/* Category / SubCategory / Price */}
      <div className='flex flex-col sm:flex-row gap-2 w-full sm:gap-8'>
        <div>
          <label className='block mb-2' htmlFor="category">Catégorie</label>
          <select id="category" className='w-full px-3 py-2' value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="Men">Hommes</option>
            <option value="Women">Femmes</option>
            <option value="Kids">Enfants</option>
          </select>
        </div>

        <div>
          <label className='block mb-2' htmlFor="subcategory">Sous-catégorie</label>
          <select id="subcategory" className='w-full px-3 py-2' value={subCategory} onChange={(e) => setSubCategory(e.target.value)}>
            <option value="Topwear">Hauts</option>
            <option value="Bottomwear">Bas</option>
            <option value="Winterwear">Vêtements d&apos;hiver</option>
          </select>
        </div>

        <div>
          <label className='block mb-2' htmlFor="price">Prix (DT)</label>
          <input
            id="price"
            className='w-full px-3 py-1.5 sm:w-[120px]'
            type="number"
            placeholder='25'
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
            min={0}
          />
        </div>
      </div>

      {/* Sizes */}
      <div>
        <p className='mb-2'>Tailles disponibles</p>
        <div className='flex gap-3' role='group' aria-label='Sélecteur de tailles'>
          {["S", "M", "L", "XL", "XXL"].map(size => (
            <button
              key={size}
              type='button'
              onClick={() => toggleSize(size)}
              className={`${sizes.includes(size) ? "bg-blue-400 text-white" : "bg-slate-200"} px-3 py-1 cursor-pointer rounded`}
              aria-pressed={sizes.includes(size)}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      {/* Bestseller */}
      <div className='flex gap-2 mt-2 items-center'>
        <input
          type="checkbox"
          id='bestseller'
          checked={bestseller}
          onChange={(e) => setBestseller(e.target.checked)}
        />
        <label className='cursor-pointer' htmlFor="bestseller">
          Ajouter aux meilleures ventes
        </label>
      </div>

      <button
        type='submit'
        disabled={submitting}
        className='w-28 py-3 mt-4 bg-black text-white hover:bg-gray-800 disabled:opacity-60 transition-colors'
      >
        {submitting ? '...' : 'AJOUTER'}
      </button>
    </form>
  )
}

export default Add
