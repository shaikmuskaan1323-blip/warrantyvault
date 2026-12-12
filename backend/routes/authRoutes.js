const express = require('express');
const { body } = require('express-validator');
const authenticate = require('../middleware/auth');
const controller = require('../controllers/authController');

const router = express.Router();
const validEmail = body('email').trim().isEmail().withMessage('Enter a valid email address.').normalizeEmail();

router.post(
  '/register',
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be between 2 and 80 characters.'),
  validEmail,
  body('password').isLength({ min: 8, max: 128 }).withMessage('Password must be at least 8 characters.'),
  controller.register
);
router.post(
  '/login',
  validEmail,
  body('password').isLength({ min: 1, max: 128 }).withMessage('Enter your password.'),
  controller.login
);
router.get('/profile', authenticate, controller.getProfile);
router.patch(
  '/profile',
  authenticate,
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be between 2 and 80 characters.'),
  validEmail,
  controller.updateProfile
);

module.exports = router;
