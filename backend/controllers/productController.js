import fs from 'fs/promises';
import { v2 as cloudinary } from 'cloudinary';
import productModel from "../models/productModel.js";

const cleanupTempFiles = async (files) => {
  await Promise.allSettled(
    files.map((file) => (file?.path ? fs.unlink(file.path) : Promise.resolve()))
  );
};

// Add product
const addProduct = async (req, res) => {
  const image1 = req.files?.image1?.[0];
  const image2 = req.files?.image2?.[0];
  const image3 = req.files?.image3?.[0];
  const image4 = req.files?.image4?.[0];
  const images = [image1, image2, image3, image4].filter(Boolean);

  try {
    const { name, description, price, category, subCategory, sizes, bestseller } = req.body;

    if (!name || !description || !price || !category || !subCategory) {
      return res.status(400).json({ success: false, message: 'Missing required product fields' });
    }

    if (images.length === 0) {
      return res.status(400).json({ success: false, message: 'At least one image is required' });
    }

    const parsedPrice = Number(price);
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      return res.status(400).json({ success: false, message: 'Price must be a positive number' });
    }

    let parsedSizes = [];
    if (typeof sizes === 'string') {
      try {
        parsedSizes = JSON.parse(sizes);
      } catch {
        parsedSizes = [sizes];
      }
    } else if (Array.isArray(sizes)) {
      parsedSizes = sizes;
    }

    const imagesUrl = await Promise.all(
      images.map(async (item) => {
        const result = await cloudinary.uploader.upload(item.path, { resource_type: 'image' });
        return result.secure_url;
      })
    );

    const productData = {
      name: name.trim(),
      description: description.trim(),
      category,
      price: parsedPrice,
      subCategory,
      bestseller: bestseller === true || bestseller === 'true',
      sizes: parsedSizes,
      image: imagesUrl,
      date: Date.now(),
    };

    const product = new productModel(productData);
    await product.save();

    return res.status(201).json({ success: true, message: 'Product added successfully' });
  } catch (error) {
    console.error('addProduct error:', error);
    return res.status(500).json({ success: false, message: 'Failed to add product' });
  } finally {
    await cleanupTempFiles(images);
  }
};

// List all products
const listProducts = async (_req, res) => {
  try {
    const products = await productModel.find({}).lean();
    return res.json({ success: true, products });
  } catch (error) {
    console.error('listProducts error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch products' });
  }
};

// Remove a product
const removeProduct = async (req, res) => {
  try {
    const { id } = req.body;
    if (!id) {
      return res.status(400).json({ success: false, message: 'Product ID is required' });
    }

    const removed = await productModel.findByIdAndDelete(id);
    if (!removed) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    return res.json({ success: true, message: 'Product removed' });
  } catch (error) {
    console.error('removeProduct error:', error);
    return res.status(500).json({ success: false, message: 'Failed to remove product' });
  }
};

// Single product info
const singleProduct = async (req, res) => {
  try {
    const { productId } = req.body;
    if (!productId) {
      return res.status(400).json({ success: false, message: 'Product ID is required' });
    }

    const product = await productModel.findById(productId).lean();
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    return res.json({ success: true, product });
  } catch (error) {
    console.error('singleProduct error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch product' });
  }
};

export { listProducts, addProduct, removeProduct, singleProduct };
