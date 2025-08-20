import mongoose from "mongoose";

const verifyEmailSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    email: { type: String, required: true, lowercase: true, trim: true },
    token: { type: String, required: true, unique: true },
    type: {
      type: String,
      enum: ["email_verification", "password_reset", "email_change"],
      default: "email_verification",
    },
    isUsed: { type: Boolean, default: false },
    expiresAt: {
      type: Date,
      required: true,
      default: () => new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
    },
  },
  { timestamps: true, versionKey: false }
);

verifyEmailSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const VerifyEmail = mongoose.model("VerifyEmail", verifyEmailSchema);

export default VerifyEmail;
