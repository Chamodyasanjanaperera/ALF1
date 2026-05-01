import mongoose from "mongoose";

const chefSettingsSchema = new mongoose.Schema(
  {
    chefBookPrice: {
      type: Number,
      required: true,
      default: 20, // Default global price
    },
  },
  { timestamps: true }
);

export const ChefSettings = mongoose.model("ChefSettings", chefSettingsSchema);
