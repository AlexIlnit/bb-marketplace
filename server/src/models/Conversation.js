import mongoose from "mongoose";

const ConversationSchema = new mongoose.Schema(
  {
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],

    // Для обычного чата — ID объявления.
    // Для чата с администратором — null.
    listing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Listing",
      required: false,
      default: null,
    },

    lastMessage: {
      type: String,
      default: "",
    },

    lastSender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
     // Состояние разговора
    status: {
      type: String,
      enum: ["active", "closed"],
      default: "active",
    },

    closedAt: {
      type: Date,
      default: null,
    },

    closedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // Оценка обслуживания

    supportAgent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
    },

    supportRatingRequestedAt: {
      type: Date,
      default: null,
    },

    // Оператор, который первым взял обращение в работу
    supportClaimedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

// Когда обращение было взято в работу
    supportClaimedAt: {
      type: Date,
      default: null,
    },
    
    supportRating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },

    supportRatedAt: {
      type: Date,
      default: null,
    },

    supportRatingComment: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
    visitorId: {
      type: String,
      default: null,
    },

    visitorName: {
      type: String,
      default: "",
    },

    visitorEmail: {
      type: String,
        default: "",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model(
  "Conversation",
  ConversationSchema
);