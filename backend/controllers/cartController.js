import userModel from '../models/userModel.js';

// Add product to user cart
const addToCart = async (req, res) => {
  try {
    const { itemId, size } = req.body;
    const userId = req.userId;

    if (!itemId || !size) {
      return res.status(400).json({ success: false, message: 'itemId and size are required' });
    }

    const userData = await userModel.findById(userId);
    if (!userData) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const cartData = structuredClone(userData.cartData) || {};

    if (!cartData[itemId]) cartData[itemId] = {};
    cartData[itemId][size] = (cartData[itemId][size] || 0) + 1;

    await userModel.findByIdAndUpdate(userId, { cartData });

    return res.json({ success: true, message: 'Added to cart' });
  } catch (error) {
    console.error('addToCart error:', error);
    return res.status(500).json({ success: false, message: 'Failed to add to cart' });
  }
};

// Update user cart
const updateCart = async (req, res) => {
  try {
    const { itemId, size, quantity } = req.body;
    const userId = req.userId;

    if (!itemId || !size || quantity === undefined) {
      return res.status(400).json({ success: false, message: 'itemId, size, and quantity are required' });
    }

    const userData = await userModel.findById(userId);
    if (!userData) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const cartData = structuredClone(userData.cartData) || {};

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

    await userModel.findByIdAndUpdate(userId, { cartData });

    return res.json({ success: true, message: 'Cart updated' });
  } catch (error) {
    console.error('updateCart error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update cart' });
  }
};

// Get user cart
const getUserCart = async (req, res) => {
  try {
    const userId = req.userId;

    const userData = await userModel.findById(userId).select('cartData');
    if (!userData) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    return res.json({ success: true, cartData: userData.cartData || {} });
  } catch (error) {
    console.error('getUserCart error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch cart' });
  }
};

export { addToCart, updateCart, getUserCart };
