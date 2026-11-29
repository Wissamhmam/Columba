import React, { useContext, useMemo } from "react";
import { ShopContext } from "../context/shopContextInstance";
import Title from "../components/Title";
import { assets } from "../assets/assets";
import CartTotal from "../components/CartTotal";

const Cart = () => {
  const { products, currency, cartItems, updateQuantity, navigate } =
    useContext(ShopContext);

  const cartData = useMemo(() => {
    if (products.length === 0) return [];
    const tempData = [];
    for (const itemId in cartItems) {
      for (const size in cartItems[itemId]) {
        if (cartItems[itemId][size] > 0) {
          tempData.push({ _id: itemId, size, quantity: cartItems[itemId][size] });
        }
      }
    }
    return tempData;
  }, [cartItems, products]);

  if (cartData.length === 0) {
    return (
      <div className="border-t border-gray-200 pt-14 min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <p className="text-gray-500 text-lg">Votre panier est vide.</p>
        <button
          onClick={() => navigate('/collection')}
          className="bg-black text-white px-8 py-3 text-sm hover:bg-gray-800 transition-colors cursor-pointer"
        >
          VOIR LA COLLECTION
        </button>
      </div>
    );
  }

  return (
    <div className="border-t border-gray-200 pt-14">
      <div className="text-2xl mb-3">
        <Title text1={"VOTRE "} text2={"PANIER"} />
      </div>

      <div>
        {cartData.map((item) => {
          const productData = products.find((product) => product._id === item._id);
          if (!productData) return null;

          return (
            <div
              key={`${item._id}-${item.size}`}
              className="py-4 border-t border-b border-gray-200 text-gray-700 grid grid-cols-[4fr_0.5fr_0.5fr] sm:grid-cols-[4fr_2fr_0.5fr] items-center gap-4"
            >
              <div className="flex items-start gap-6">
                <img
                  className="w-16 sm:w-20"
                  src={productData.image[0]}
                  alt={productData.name}
                  loading="lazy"
                />
                <div>
                  <p className="text-xs sm:text-lg font-medium">{productData.name}</p>
                  <div className="flex items-center gap-5 mt-2">
                    <p>{productData.price} {currency}</p>
                    <p className="px-2 sm:px-3 sm:py-1 border bg-slate-50">{item.size}</p>
                  </div>
                </div>
              </div>

              <input
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (!Number.isFinite(val) || val < 1) return;
                  updateQuantity(item._id, item.size, Math.floor(val));
                }}
                className="border max-w-12 sm:max-w-20 px-1 sm:px-2 py-1"
                type="number"
                min={1}
                value={item.quantity}
                aria-label={`Quantité pour ${productData.name}`}
              />

              <button
                type="button"
                onClick={() => updateQuantity(item._id, item.size, 0)}
                className="cursor-pointer justify-self-end sm:justify-self-start"
                aria-label={`Supprimer ${productData.name} du panier`}
              >
                <img className="w-4 mr-4 sm:w-5" src={assets.deleteBin} alt="" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>

      <div className="flex justify-end my-20">
        <div className="w-full sm:w-[450px]">
          <CartTotal />
          <div className="w-full text-end">
            <button
              onClick={() => navigate("/place-order")}
              className="bg-black text-white text-sm my-8 py-3 px-8 hover:bg-gray-800 transition-colors cursor-pointer"
            >
              PASSER À LA CAISSE
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
