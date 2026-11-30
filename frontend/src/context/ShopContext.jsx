import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ShopContext } from './shopContextInstance';

const ShopContextProvider = (props) => {
  const currency = 'DT';
  const delivery_fee = 7;
  const backendUrl = (import.meta.env.VITE_BACKEND_URL || 'https://columba.onrender.com').trim().replace(/\/+$/, '');

  const [search, setSearch] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [products, setProducts] = useState([]);
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [cartItems, setCartItems] = useState(() => {
    if (localStorage.getItem('token')) return {};
    try {
      const saved = localStorage.getItem('cart');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const navigate = useNavigate();

  const addToCart = useCallback(async (itemId, size) => {
    if (!size) {
      toast.error('Sélectionnez la taille du produit');
      return;
    }

    setCartItems((prev) => {
      const cartData = structuredClone(prev);
      if (!cartData[itemId]) cartData[itemId] = {};
      cartData[itemId][size] = (cartData[itemId][size] || 0) + 1;
      return cartData;
    });

    if (token) {
      try {
        await axios.post(
          `${backendUrl}/api/cart/add`,
          { itemId, size },
          { headers: { token } }
        );
      } catch (error) {
        console.error(error);
        toast.error("Erreur lors de l'ajout au panier");
      }
    }
  }, [backendUrl, token]);

  const getCartCount = useCallback(() => {
    let totalCount = 0;
    for (const itemId in cartItems) {
      for (const size in cartItems[itemId]) {
        totalCount += cartItems[itemId][size];
      }
    }
    return totalCount;
  }, [cartItems]);

  const updateQuantity = useCallback(async (itemId, size, quantity) => {
    setCartItems((prev) => {
      const cartData = structuredClone(prev);
      if (quantity === 0) {
        if (cartData[itemId]) {
          delete cartData[itemId][size];
          if (Object.keys(cartData[itemId]).length === 0) {
            delete cartData[itemId];
          }
        }
      } else {
        if (!cartData[itemId]) cartData[itemId] = {};
        cartData[itemId][size] = quantity;
      }
      return cartData;
    });

    if (token) {
      try {
        await axios.post(
          `${backendUrl}/api/cart/update`,
          { itemId, size, quantity },
          { headers: { token } }
        );
      } catch (error) {
        console.error(error);
        toast.error('Erreur lors de la mise à jour du panier');
      }
    }
  }, [backendUrl, token]);

  const getCartAmount = useCallback(() => {
    let totalAmount = 0;
    for (const itemId in cartItems) {
      const itemInfo = products.find((p) => p._id === itemId);
      if (!itemInfo) continue;
      for (const size in cartItems[itemId]) {
        totalAmount += itemInfo.price * cartItems[itemId][size];
      }
    }
    return totalAmount;
  }, [cartItems, products]);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    let cancelled = false;
    const loadProducts = async () => {
      try {
        const response = await axios.get(`${backendUrl}/api/product/list`);
        if (!cancelled) {
          if (response.data.success) {
            setProducts(response.data.products);
          } else {
            toast.error(response.data.message);
          }
        }
      } catch (error) {
        if (!cancelled) {
          console.error(error);
          toast.error(error.message);
        }
      }
    };
    loadProducts();
    return () => {
      cancelled = true;
    };
  }, [backendUrl]);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    const fetchUserCart = async () => {
      try {
        const response = await axios.post(
          `${backendUrl}/api/cart/get`,
          {},
          { headers: { token } }
        );
        if (!cancelled && response.data.success) {
          setCartItems(response.data.cartData || {});
        }
      } catch (error) {
        if (!cancelled) {
          console.error(error);
          toast.error('Erreur lors du chargement du panier');
        }
      }
    };
    fetchUserCart();
    return () => {
      cancelled = true;
    };
  }, [backendUrl, token]);

  const value = {
    products,
    currency,
    delivery_fee,
    search,
    setSearch,
    showSearch,
    setShowSearch,
    cartItems,
    addToCart,
    getCartCount,
    updateQuantity,
    getCartAmount,
    navigate,
    backendUrl,
    token,
    setToken,
    setCartItems,
  };

  return (
    <ShopContext.Provider value={value}>
      {props.children}
    </ShopContext.Provider>
  );
};

export default ShopContextProvider;
