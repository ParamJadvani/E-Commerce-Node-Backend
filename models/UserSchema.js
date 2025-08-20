import mongoose from "mongoose";
import VerifyEmail from "./VerifyEmailSchema.js";
import Cart from "./CartSchema.js";
import Product from "./ProductSchema.js";

const AddressSchema = new mongoose.Schema(
  {
    street: { type: String, trim: true },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    zipCode: { type: String, trim: true },
    country: { type: String, trim: true },
  },
  { _id: false, versionKey: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [50, "Name cannot exceed 50 characters"],
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        "Please enter a valid email address",
      ],
    },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    isEmailVerified: { type: Boolean, default: false },
    phone: String,
    address: {
      type: AddressSchema,
      default: null,
    },
  },
  { timestamps: true, versionKey: false }
);

// Cleanup after user deletion
async function cleanupRelatedData(userId) {
  if (!userId) return;
  await Promise.all([
    VerifyEmail.deleteMany({ user: userId }),
    Cart.deleteOne({ user: userId }),
    Product.updateMany(
      { "reviews.user": userId },
      { $pull: { reviews: { user: userId } } }
    ),
  ]);
}

// Trigger on deleteOne and findOneAndDelete
userSchema.post(["findOneAndDelete", "deleteOne"], async function (doc) {
  const user = doc || (await this.model.findOne(this.getQuery()));
  if (user) {
    await cleanupRelatedData(user._id);
  }
});

const User = mongoose.model("User", userSchema);
export default User;
