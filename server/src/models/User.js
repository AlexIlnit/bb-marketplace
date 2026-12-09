import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
    },

    password: {
  type: String,
  required: true,
  select: false,
},

    acceptedTerms: {
      type: Boolean,
      default: false,
    },

    acceptedTermsVersion: {
      type: String,
      default: "1.0",
    },

    acceptedTermsDate: {
      type: Date,
    },

    consentWithdrawnAt: {
  type: Date,
  default: null,
},

consentStatus: {
  type: String,
  enum: ["accepted", "withdrawn"],
  default: "withdrawn",
},

    passwordResetTokenHash: {
      type: String,
      default: null,
      select: false,
      },

    passwordResetExpires: {
      type: Date,
      default: null,
      select: false,
    },

    avatar: {
      type: String,
      default: "",
    },

    rating: {
     average: {
     type: Number,
     default: 0,
    },
    count: {
    type: Number,
    default: 0,
     },
    },

    phone: {
      type: String,
      required: true,
      trim: true,
      default: "",
    },

    tokenVersion: {
  type: Number,
  default: 0,
},

    points: {
    type: Number,
    default: 0,
    min: 0,
    },

    role: {
      type: String,
      enum: ["user", "admin", "moderator"],
      default: "user",
    },

    isBlocked: {
      type: Boolean,
      default: false,
    },

    online: {
      type: Boolean,
      default: false,
    },

    lastSeen: {
      type: Date,
      default: null,
    },

    socketId: {
      type: String,
      default: null,
    },

    phoneVerified: {
      type: Boolean,
      default: false,
    },

    loginCodeHash: {
      type: String,
      default: null,
    },

    loginCodeExpires: {
      type: Date,
      default: null,
    },

    loginCodeAttempts: {
      type: Number,
      default: 0,
    },

    loginCodeSentAt: {
      type: Date,
      default: null,
    },

    isSupport: {
      type: Boolean,
      default: false,
    },

    emailVerified:{
      type:Boolean,
      default:false
    },
    isDemo: { type: Boolean, default: false, index: true },
    seedBatch: { type: String, default: null, index: true },

    emailVerifyToken:String,

    emailVerifyExpires:Date
    },
  {
    timestamps: true,
  }
);

export default mongoose.model("User", userSchema);