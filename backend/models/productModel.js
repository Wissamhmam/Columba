import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, index: true },
  description: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  image: { type: Array, required: true },
  category: { type: String, required: true, index: true },
  subCategory: { type: String, required: true, index: true },
  sizes: { type: Array, required: true },
  bestseller: { type: Boolean, default: false, index: true },
  date: { type: Number, required: true, index: true },
});

const productModel = mongoose.models.product || mongoose.model("product", productSchema);

export default productModel;
