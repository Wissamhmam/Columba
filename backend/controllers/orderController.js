import orderModel from '../models/orderModel.js';
import userModel from '../models/userModel.js';
import productModel from '../models/productModel.js';

const ALLOWED_STATUSES = ['Order Placed', 'Packing', 'Shipped', 'Out for delivery', 'Delivered'];

// Place order using COD method
const placeOrder = async (req, res) => {
  try {
    const { amount, address } = req.body;
    const userId = req.userId;

    if (!address || !address.firstName || !address.lastName) {
      return res.status(400).json({ success: false, message: 'Delivery address is required' });
    }

    // Get current cart
    const user = await userModel.findById(userId).select('cartData');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const cartData = user.cartData || {};
    if (Object.keys(cartData).length === 0) {
      return res.status(400).json({ success: false, message: 'Cart is empty' });
    }

    // Fetch all products in cart in one query (N+1 fix)
    const productIds = Object.keys(cartData);
    const dbProducts = await productModel.find({ _id: { $in: productIds } }).lean();
    const productMap = Object.fromEntries(dbProducts.map(p => [p._id.toString(), p]));

    const items = [];
    let calculatedAmount = 0;

    for (const itemId of productIds) {
      const product = productMap[itemId];
      if (!product) {
        console.warn(`Product ${itemId} not found — skipping`);
        continue;
      }
      for (const size of Object.keys(cartData[itemId])) {
        const quantity = cartData[itemId][size];
        items.push({
          itemId: product._id,
          name: product.name,
          price: product.price,
          image: product.image,
          size,
          quantity,
        });
        calculatedAmount += product.price * quantity;
      }
    }

    if (items.length === 0) {
      return res.status(400).json({ success: false, message: 'No valid items in cart' });
    }

    if (typeof amount === 'number' && Math.abs(calculatedAmount - amount) > 0.01) {
      console.warn(`Amount mismatch: frontend=${amount}, calculated=${calculatedAmount}`);
    }

    const orderData = {
      userId,
      items,
      amount: calculatedAmount,
      address,
      paymentMethod: 'COD',
      payment: false,
      date: Date.now(),
    };

    const newOrder = new orderModel(orderData);
    await newOrder.save();

    // Clear cart
    await userModel.findByIdAndUpdate(userId, { cartData: {} });

    return res.status(200).json({ success: true, message: 'Order placed successfully' });
  } catch (error) {
    console.error('placeOrder error:', error);
    return res.status(500).json({ success: false, message: 'Failed to place order' });
  }
};

// All orders for admin (paginated)
const allOrdres = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, parseInt(req.query.limit) || 50);
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      orderModel.find().sort({ date: -1 }).skip(skip).limit(limit).lean(),
      orderModel.countDocuments(),
    ]);

    return res.status(200).json({ success: true, orders, total, page, limit });
  } catch (error) {
    console.error('allOrdres error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch orders' });
  }
};

// User orders for frontend
const userOrders = async (req, res) => {
  try {
    const userId = req.userId;
    const orders = await orderModel.find({ userId }).sort({ date: -1 }).lean();
    return res.status(200).json({ success: true, orders });
  } catch (error) {
    console.error('userOrders error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch orders' });
  }
};

// Update order status (admin)
const updateStatus = async (req, res) => {
  try {
    const { orderId, status } = req.body;

    if (!orderId || !status) {
      return res.status(400).json({ success: false, message: 'orderId and status are required' });
    }

    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    const updated = await orderModel.findByIdAndUpdate(orderId, { status }, { new: true });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    return res.status(200).json({ success: true, message: 'Order status updated' });
  } catch (error) {
    console.error('updateStatus error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update order status' });
  }
};

export { placeOrder, allOrdres, userOrders, updateStatus };
