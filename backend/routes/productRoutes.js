const express = require('express');
const { body } = require('express-validator');
const authenticate = require('../middleware/auth');
const uploadBill = require('../middleware/upload');
const controller = require('../controllers/productController');

const router = express.Router();
const productFields = [
  body('productName').trim().isLength({ min: 1, max: 120 }).withMessage('Product name is required.'),
  body('brand').trim().isLength({ min: 1, max: 80 }).withMessage('Brand is required.'),
  body('category').trim().isLength({ min: 1, max: 60 }).withMessage('Choose a product category.'),
  body('purchaseDate').isISO8601().withMessage('Enter a valid purchase date.'),
  body('purchasePrice').isFloat({ min: 0 }).withMessage('Purchase price must be zero or more.'),
  body('warrantyStartDate').isISO8601().withMessage('Enter a valid warranty start date.'),
  body('warrantyDuration').isInt({ min: 1, max: 600 }).withMessage('Warranty duration must be between 1 and 600 months.'),
  body('sellerName').optional({ values: 'falsy' }).isLength({ max: 120 }).withMessage('Seller name is too long.'),
  body('serialNumber').optional({ values: 'falsy' }).isLength({ max: 120 }).withMessage('Serial number is too long.'),
  body('notes').optional({ values: 'falsy' }).isLength({ max: 2000 }).withMessage('Notes must be 2000 characters or fewer.'),
];

router.use(authenticate);
router.get('/', controller.getProducts);
router.get('/reminders', controller.getReminders);
router.get('/:id', controller.getProduct);
router.post('/', uploadBill, productFields, controller.createProduct);
router.put('/:id', uploadBill, productFields, controller.updateProduct);
router.delete('/:id', controller.deleteProduct);

module.exports = router;
