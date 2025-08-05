const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const SubscriptionSchema = new Schema(
  {
    userId: {
      type: String,
    },
    customerId: {
      type: String,
    },
    subscriptionId: {
      type: String,
      required: true,
    },
    start: {
      type: Number,
    },
    end: {
      type: Number,
    },
    plan: {
        id: String,
        active: Boolean,
        amount: Number,
        amount_decimal: String,
        currency: String,
        interval: String,
        interval_count: Number,
        nickname: String,
        product: String,
        features: String,
        seats: String,
        imageUrl: String,
    },
    status: {
      type: String,
      enum: ["Created", "Active", "Cancelled", "Pending", "Paused"],
      default: "Pending",
    },
  },
  {
    timestamps: true, // This adds createdAt and updatedAt automatically
  }
);

export const Subscription = mongoose.model("Subscription", SubscriptionSchema);
