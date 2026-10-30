import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
    },

    senderId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "User",
  default: null,
},

receiverId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "User",
  default: null,
},

senderType: {
  type: String,
  enum: ["user", "guest"],
  default: "user",
},

senderName: {
  type: String,
  default: "",
  trim: true,
},
    
    text: {
      type: String,
      default: "",
      trim: true,
    },

    images: [
      {
        type: String,
      },
    ],

    isRead: {
      type: Boolean,
      default: false,
    },

    edited: {
      type: Boolean,
      default: false,
    },

    deleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Message", messageSchema);