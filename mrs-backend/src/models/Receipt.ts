const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const ReceiptSchema = new Schema({
  receiptId: {
    type: String,
    required: true,
    unique: true,
  },
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  subscriptionId: {
    type: String,
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  currency: {
    type: String,
    required: true,
  },
  date: {
    type: Number,
    required: true,
  },
  receiptUrl: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    required: true,
    enum: ["Paid", "Unpaid", "Failed"],
  },
});

export const Invoice = mongoose.model("Receipt", ReceiptSchema);
