const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const WalletSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    balance: {
      type: Number,
      required: true,
      default: 0,
    },
    currency: {
      type: String,
      required: true,
      default: "USD",
    },
  },
  {
    timestamps: true, // This adds createdAt and updatedAt automatically
  }
);

const WalletTransactionSchema = new Schema(
  {
    wallet: {
      type: Schema.Types.ObjectId,
      ref: "Wallet",
      required: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    type: {
      type: String,
      required: true,
      enum: ["credit", "debit"],
    },
    purpose: {
      type: String,
      required: true,
      //enum: ["topup", "design_purchase"],
    },
    stripePaymentIntentId: {
      type: String,
    },
    status: {
      type: String,
      required: true,
      enum: ["success", "failed", "pending"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

export const Wallet = mongoose.model("Wallet", WalletSchema);
export const WalletTransaction = mongoose.model(
  "WalletTransaction",
  WalletTransactionSchema
);
