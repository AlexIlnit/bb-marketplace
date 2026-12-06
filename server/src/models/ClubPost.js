import mongoose from "mongoose";

const clubPostSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 10000,
    },

    category: {
      type: String,
      default: "general",
      trim: true,
      lowercase: true,
      index: true,
    },

    images: {
      type: [String],
      default: [],
      validate: {
        validator: (images) => images.length <= 8,
        message: "Можно добавить не более 8 изображений",
      },
    },

    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    status: {
      type: String,
      enum: ["pending", "published", "hidden"],
      default: "pending",
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

clubPostSchema.index({ status: 1, createdAt: -1 });
clubPostSchema.index({ category: 1, status: 1, createdAt: -1 });

export default mongoose.model("ClubPost", clubPostSchema);