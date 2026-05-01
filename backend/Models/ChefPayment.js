import mongoose from "mongoose";

const chefPaymentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    receiptUrl: {
      type: String,
      required: true,
    },
    amount: {
      type: Number,
      default: 0, // In case there's a specific dynamic price, though it might be fixed.
    },
  },
  { timestamps: true }
);

export const ChefPayment = mongoose.model("ChefPayment", chefPaymentSchema);
