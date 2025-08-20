import mongoose from "mongoose";

const { Schema } = mongoose;

// Review schema (matching JSON structure, not referencing User model)
const reviewSchema = new Schema(
  {
    user: { type: String, required: true, trim: true }, // Name of reviewer
    image: { type: String, trim: true }, // Profile image URL
    comment: { type: String, trim: true, maxlength: 500 },
    rating: { type: Number, required: true, min: 1, max: 5 },
  },
  { _id: false, versionKey: false }
);

// Image schema
const imageSchema = new Schema(
  {
    url: { type: String, required: true, trim: true },
    altText: { type: String, default: "", trim: true },
  },
  { _id: false, versionKey: false }
);

// Specification schema
const specificationSchema = new Schema(
  {
    key: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
  },
  { _id: false, versionKey: false }
);

// Vendor schema
const vendorSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    image: { type: String, trim: true },
    products: { type: Number, default: 0 },
    sales: { type: Number, default: 0 },
    phone: { type: String, trim: true },
    email: { type: String, trim: true },
    address: { type: String, trim: true },
    about: { type: String, trim: true },
  },
  { _id: false, versionKey: false }
);

const productSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxlength: [200, "Product name cannot exceed 200 characters"],
    },
    description: {
      type: String,
      required: [true, "Product description is required"],
      trim: true,
    },
    sku: {
      type: String,
      unique: true,
      uppercase: true,
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0, "Price cannot be negative"],
    },
    mrp: {
      type: Number,
      min: [0, "MRP cannot be negative"],
    },
    discountPercent: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    isInStock: {
      type: Boolean,
      default: true,
    },
    category: { type: String, required: true, trim: true },
    subcategory: { type: String, trim: true },
    brand: { type: String, trim: true },
    sizes: [String],
    colors: [String],
    images: [imageSchema],
    specifications: [specificationSchema],
    vendor: vendorSchema,
    ratings: {
      average: { type: Number, default: 0, min: 0, max: 5 },
      count: { type: Number, default: 0 },
    },
    reviews: [reviewSchema],
    tags: [String],
    isActive: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
    dealEndsAt: { type: Date },
    liveVisitors: { type: Number, default: 0 },
  },
  { timestamps: true, versionKey: false }
);

// Indexes for better search & filtering
productSchema.index({ name: "text", description: "text" });
productSchema.index({ category: 1 });
productSchema.index({ brand: 1 });
productSchema.index({ price: 1 });
productSchema.index({ isActive: 1 });
productSchema.index({ featured: 1 });

// Remove product from carts on delete
productSchema.post(["findOneAndDelete", "deleteOne"], async function (doc) {
  const product = doc || (await this.model.findOne(this.getQuery()));
  if (product) {
    await mongoose
      .model("Cart")
      .updateMany({}, { $pull: { items: { product: product._id } } });
  }
});

const Product = mongoose.model("Product", productSchema);
export default Product;
