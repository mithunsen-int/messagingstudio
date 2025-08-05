const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const InvoiceSchema = new Schema({
  invoiceId: {
    type: String,
    required: true,
    unique: true
  },
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  subscriptionId: {
    type: String,
  },
  amount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    required: true
  },
  date: {
    type: Number,
    required: true
  },
  invoicePdf: {
    type: String,
    required: true
  },
  invoiceUrl: {
    type: String,
  },
  status: {
    type: String,
    required: true,
    enum: ['Paid', 'Unpaid', 'Failed']
  }
});

export const Invoice = mongoose.model('Invoice', InvoiceSchema);
