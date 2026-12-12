
import mongoose from "mongoose";

const listingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    // Красивый URL объявления
    slug: {
  type: String,
  trim: true,
  default: undefined,
},

    description: {
      type: String,
      required: true,
    },

    price: {
      type: Number,
      required: true,
    },

        // Предыдущая цена до последнего снижения
    previousPrice: {
      type: Number,
      default: null,
    },

    // Дата последнего снижения
    priceChangedAt: {
      type: Date,
      default: null,
    },

    // История изменения стоимости
    priceHistory: {
      type: [
        {
          from: Number,
          to: Number,
          changedAt: {
            type: Date,
            default: Date.now,
          },
        },
      ],
      default: [],
    },

    // Изменения, ожидающие повторной модерации
    moderationChanges: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    images: {
      type: [String],
      default: [],
    },

    city: String,

    region: {
      type: String,
      required: true,
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
    },

    views: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    isTop: {
      type: Boolean,
      default: false,
    },

    topUntil: {
      type: Date,
      default: null,
    },

    pointsAwarded: {
      type: Boolean,
      default: false,
    },

    condition: {
      type: String,
      enum: ["new", "used"],
      default: "used",
    },

    sellerType: {
      type: String,
      enum: ["private", "company"],
      default: "private",
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    showPhone: {
      type: Boolean,
      default: true,
    },

    allowChat: {
      type: Boolean,
      default: true,
    },

    characteristics: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    publicationRewardGranted: {
      type: Boolean,
      default: false,
    },

    isDemo: {
      type: Boolean,
      default: false,
      index: true,
    },

    seedBatch: {
      type: String,
      default: null,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Индексы объявлений
listingSchema.index({ status: 1, createdAt: -1 });
listingSchema.index({ city: 1, status: 1 });
listingSchema.index({ region: 1, status: 1 });

listingSchema.index({
  status: 1,
  priceChangedAt: -1,
});

listingSchema.index({
  status: 1,
  previousPrice: 1,
  price: 1,
});

// Уникальный индекс slug
listingSchema.index(
  { slug: 1 },
  {
    unique: true,
    sparse: true,
  }
);

const Listing = mongoose.model("Listing", listingSchema);

export default Listing;
