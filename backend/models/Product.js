const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    productName: { type: String, required: true, trim: true, maxlength: 120 },
    brand: { type: String, required: true, trim: true, maxlength: 80 },
    category: { type: String, required: true, trim: true, maxlength: 60 },
    purchaseDate: { type: Date, required: true },
    purchasePrice: { type: Number, required: true, min: 0 },
    warrantyStartDate: { type: Date, required: true },
    warrantyDuration: { type: Number, required: true, min: 1, max: 600 },
    warrantyExpiryDate: { type: Date, required: true, index: true },
    sellerName: { type: String, trim: true, maxlength: 120, default: '' },
    serialNumber: { type: String, trim: true, maxlength: 120, default: '' },
    billUrl: { type: String, default: '' },
    notes: { type: String, trim: true, maxlength: 2000, default: '' },
  },
  { timestamps: true }
);

productSchema.index({ userId: 1, warrantyExpiryDate: 1 });

module.exports = mongoose.model('Product', productSchema);
