import mongoose from "mongoose";

const SupportRatingSchema = new mongoose.Schema(
  {
    // ID обращения сохраняется как история, даже если Conversation удалён.
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      unique: true,
    },

    operator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    customerName: {
      type: String,
      default: "",
    },

    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true,
    },

    comment: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    ratedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

export default mongoose.model("SupportRating", SupportRatingSchema);