import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    listing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Listing",
      required: true,
    },
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reportedUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reason: {
      type: String,
      required: true,
      enum: [
        "Мошенничество или обман",
        "Неверная информация",
        "Подозрительно низкая цена",
        "Запрещённый товар или услуга",
        "Дубликат объявления",
        "Неприемлемое содержание",
        "Другая причина",
      ],
    },
    details: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
    status: {
      type: String,
      enum: ["new", "in_review", "resolved", "rejected"],
      default: "new",
    },
    adminComment: {
      type: String,
      default: "",
      maxlength: 1000,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

// Одна жалоба от одного пользователя на одно объявление
reportSchema.index(
  { listing: 1, reporter: 1 },
  { unique: true }
);

export default mongoose.model("Report", reportSchema);