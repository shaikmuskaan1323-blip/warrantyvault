const { validationResult } = require('express-validator');
const Product = require('../models/Product');
const { calculateExpiry, statusFilter } = require('../utils/warranty');

function validateProduct(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ message: errors.array()[0].msg });
    return false;
  }
  return true;
}

function productData(body) {
  return {
    productName: body.productName,
    brand: body.brand,
    category: body.category,
    purchaseDate: body.purchaseDate,
    purchasePrice: body.purchasePrice,
    warrantyStartDate: body.warrantyStartDate,
    warrantyDuration: body.warrantyDuration,
    warrantyExpiryDate: calculateExpiry(body.warrantyStartDate, body.warrantyDuration),
    sellerName: body.sellerName || '',
    serialNumber: body.serialNumber || '',
    notes: body.notes || '',
  };
}

exports.getProducts = async (req, res, next) => {
  try {
    const queryFields = ['search', 'category', 'status', 'sort'];
    if (queryFields.some((field) => req.query[field] !== undefined && typeof req.query[field] !== 'string')) {
      return res.status(400).json({ message: 'Search and filter parameters must each be a single text value.' });
    }
    if (req.query.status && !['active', 'expiring', 'expired'].includes(req.query.status)) {
      return res.status(400).json({ message: 'Status must be active, expiring, or expired.' });
    }
    if (req.query.sort && !['soonest', 'latest'].includes(req.query.sort)) {
      return res.status(400).json({ message: 'Sort must be soonest or latest.' });
    }
    const filter = { userId: req.userId };
    const search = (req.query.search || '').trim().slice(0, 100);
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { productName: { $regex: escaped, $options: 'i' } },
        { brand: { $regex: escaped, $options: 'i' } },
      ];
    }
    if (req.query.category) filter.category = req.query.category;
    const status = statusFilter(req.query.status);
    if (status) Object.assign(filter, status);
    const sortDirection = req.query.sort === 'latest' ? -1 : 1;
    const sort = req.query.sort ? { warrantyExpiryDate: sortDirection } : { createdAt: -1 };
    const products = await Product.find(filter).sort(sort).limit(200);
    return res.json({ products });
  } catch (error) {
    return next(error);
  }
};

exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, userId: req.userId });
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    return res.json({ product });
  } catch (error) {
    return next(error);
  }
};

exports.createProduct = async (req, res, next) => {
  try {
    if (!validateProduct(req, res)) return;
    const product = await Product.create({
      ...productData(req.body),
      userId: req.userId,
      billUrl: req.file?.path || '',
    });
    return res.status(201).json({ product });
  } catch (error) {
    return next(error);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    if (!validateProduct(req, res)) return;
    const changes = productData(req.body);
    if (req.file) changes.billUrl = req.file.path;
    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      changes,
      { new: true, runValidators: true }
    );
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    return res.json({ product });
  } catch (error) {
    return next(error);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
};

exports.getReminders = async (req, res, next) => {
  try {
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const end = new Date(today);
    end.setUTCDate(end.getUTCDate() + 30);
    const products = await Product.find({
      userId: req.userId,
      warrantyExpiryDate: { $gte: today, $lte: end },
    }).sort({ warrantyExpiryDate: 1 });
    return res.json({ reminders: products });
  } catch (error) {
    return next(error);
  }
};
