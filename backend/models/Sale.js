const mongoose = require('mongoose');

const SaleSchema = new mongoose.Schema({
  customerName: { type: String, required: true },
  customerPhone: { type: String, required: true },
  items: [
    {
      bookId: { type: mongoose.Schema.Types.ObjectId, ref: 'Book' },
      title: String,
      price: Number,
      quantity: Number,
      subtotal: Number
    }
  ],
  totalAmount: { type: Number, required: true },
  paymentMethod: { type: String, default: 'QR_CODE' },
  paymentStatus: { type: String, default: 'COMPLETED' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Sale', SaleSchema);