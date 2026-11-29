import React, { useContext, useState } from 'react'
import Title from '../components/Title'
import CartTotal from '../components/CartTotal'
import { ShopContext } from '../context/shopContextInstance'
import { toast } from 'react-toastify'
import axios from 'axios'

const PlaceOrder = () => {
  const { navigate, setCartItems, backendUrl, token, getCartAmount, delivery_fee } = useContext(ShopContext)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    street: '',
    city: '',
    state: '',
    zipcode: '',
    country: '',
    phone: '',
  })

  const onChangeHandler = (event) => {
    const { name, value } = event.target
    setFormData(data => ({ ...data, [name]: value }))
  }

  const onSubmitHandler = async (event) => {
    event.preventDefault()
    if (isSubmitting) return
    setIsSubmitting(true)

    try {
      if (!token) {
        toast.error('Veuillez vous connecter pour passer une commande')
        navigate('/login')
        return
      }

      const orderData = {
        address: formData,
        amount: getCartAmount() + delivery_fee,
      }

      const response = await axios.post(
        `${backendUrl}/api/order/place`,
        orderData,
        { headers: { token } }
      )

      if (response.data.success) {
        setCartItems({})
        localStorage.removeItem('cart')
        navigate('/orders')
      } else {
        toast.error(response.data.message)
      }
    } catch (error) {
      console.error(error)
      toast.error(error.response?.data?.message || 'Une erreur est survenue')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={onSubmitHandler} className="flex flex-col sm:flex-row justify-between gap-4 pt-5 sm:pt-14 min-h-[80vh] border-t">
      {/* Left side — delivery address */}
      <div className="flex flex-col gap-4 w-full sm:max-w-[480px]">
        <div className="text-xl sm:text-2xl my-3">
          <Title text1={"LIVRAISON "} text2={"INFORMATIONS"} />
        </div>

        <div className="flex gap-3">
          <input required onChange={onChangeHandler} name="firstName" value={formData.firstName}
            className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="text" placeholder="Prénom" />
          <input required onChange={onChangeHandler} name="lastName" value={formData.lastName}
            className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="text" placeholder="Nom" />
        </div>

        <input required onChange={onChangeHandler} name="email" value={formData.email}
          className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="email" placeholder="Adresse e-mail" />

        <input required onChange={onChangeHandler} name="street" value={formData.street}
          className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="text" placeholder="Rue" />

        <div className="flex gap-3">
          <input required onChange={onChangeHandler} name="city" value={formData.city}
            className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="text" placeholder="Ville" />
          <input required onChange={onChangeHandler} name="state" value={formData.state}
            className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="text" placeholder="État / Gouvernorat" />
        </div>

        <div className="flex gap-3">
          <input required onChange={onChangeHandler} name="zipcode" value={formData.zipcode}
            className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="text" placeholder="Code postal" />
          <input required onChange={onChangeHandler} name="country" value={formData.country}
            className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="text" placeholder="Pays" />
        </div>

        <input required onChange={onChangeHandler} name="phone" value={formData.phone}
          className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="tel" placeholder="Téléphone" />
      </div>

      {/* Right side — summary + payment */}
      <div className="mt-8 w-full sm:w-auto">
        <div className="mt-8 w-full sm:min-w-[20rem]">
          <CartTotal />
        </div>

        <div className="mt-12">
          <Title text1={"MODE DE "} text2={"PAIEMENT"} />

          <div className="flex gap-3 flex-col lg:flex-row">
            <div className="flex items-center gap-3 border p-2 px-3 cursor-default">
              <p className="bg-green-400 border-gray-300 w-3.5 h-3.5 border rounded-full"></p>
              <p className="text-gray-500 text-sm font-medium">PAIEMENT À LA LIVRAISON</p>
            </div>
          </div>

          <div className="w-full text-end mt-8">
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-black text-white px-16 py-3 text-sm cursor-pointer hover:bg-gray-800 disabled:opacity-60 transition-colors"
            >
              {isSubmitting ? 'TRAITEMENT...' : 'PASSER LA COMMANDE'}
            </button>
          </div>
        </div>
      </div>
    </form>
  )
}

export default PlaceOrder
