import mongoose from "mongoose";

const cartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
  quantity: { type: Number, required: true, min: 1, default: 1 },
  price: { type: Number, required: true, min: 0 },
  totalPrice: { type: Number, min: 0 },
});

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    items: [cartItemSchema],
    totalItems: { type: Number, default: 0 },
    totalAmount: { type: Number, default: 0 },
    appliedCoupon: {
      code: String,
      discount: { type: Number, default: 0 },
      discountType: {
        type: String,
        enum: ["percentage", "fixed"],
        default: "percentage",
      },
    },
    finalAmount: { type: Number, default: 0 },
  },
  { timestamps: true, versionKey: false }
);

// Virtual total
cartSchema.virtual("calculatedTotal").get(function () {
  return this.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
});

// Pre-save to calculate totals
cartSchema.pre("save", function (next) {
  this.totalItems = this.items.reduce((sum, item) => sum + item.quantity, 0);
  this.totalAmount = this.calculatedTotal;

  if (this.appliedCoupon?.discount > 0) {
    if (this.appliedCoupon.discountType === "percentage") {
      this.finalAmount =
        this.totalAmount -
        (this.totalAmount * this.appliedCoupon.discount) / 100;
    } else {
      this.finalAmount = Math.max(
        0,
        this.totalAmount - this.appliedCoupon.discount
      );
    }
  } else {
    this.finalAmount = this.totalAmount;
  }
  next();
});

const Cart = mongoose.model("Cart", cartSchema);
export default Cart;
