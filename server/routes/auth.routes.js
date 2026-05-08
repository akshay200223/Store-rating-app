const express = require('express');
const router  = express.Router();
const { body } = require('express-validator');
const authController = require('../controllers/auth.controller');
const auth = require('../middleware/auth');

const passwordRules = [
  body('password')
    .isLength({ min: 8, max: 16 })
    .withMessage('Password must be 8-16 characters')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter')
    .matches(/[^a-zA-Z0-9]/)
    .withMessage('Password must contain at least one special character')
];

router.post('/signup',
  [
    body('name').isLength({ min: 20, max: 60 }).withMessage('Name must be 20-60 characters'),
    body('email').isEmail().withMessage('Invalid email'),
    body('address').isLength({ max: 400 }).withMessage('Address max 400 characters'),
    ...passwordRules,
  ],
  authController.signup
);

router.post('/login',
  [
    body('email').isEmail().withMessage('Invalid email'),
    body('password').notEmpty().withMessage('Password required'),
  ],
  authController.login
);

router.put('/change-password',
  auth,
  [
    body('currentPassword').notEmpty().withMessage('Current password required'),
    ...passwordRules,
  ],
  authController.changePassword
);

module.exports = router;
