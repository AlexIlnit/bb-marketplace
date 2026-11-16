import mongoose from "mongoose";

const siteSettingsSchema = new mongoose.Schema(
  {
    siteName: {
      type: String,
      default: "ZEO",
      trim: true,
    },

    address: {
      type: String,
      default: "",
      trim: true,
    },

    phone: {
      type: String,
      default: "",
      trim: true,
    },

    telegram: {
      type: String,
      default: "",
      trim: true,
    },

    email: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
    },

    logo: {
      type: String,
      default: "",
      trim: true,
    },

    domain: {
      type: String,
      default: "https://zeo.by",
      trim: true,
    },

    favicon: {
      type: String,
      default: "",
      trim: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    // Вход с подтверждением по SMS
    smsLoginEnabled: {
      type: Boolean,
      default: true,
    },
    promotionCost: {
      type: Number,
      default: 10,
      min: 1,
      max: 100000,
    },
    publicationReward: {
      type: Number,
      default: 1,
      min: 0,
      max: 100000,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("SiteSettings", siteSettingsSchema);
