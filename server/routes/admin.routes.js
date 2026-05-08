const express = require('express');
const router  = express.Router();
const { body } = require('express-validator');
const adminController = require('../controllers/admin.controller');
const auth = require('../middleware/auth');
const role = require('../middleware/role');

// All admin routes require auth + admin role
router.use(auth, role('admin'));

// Dashboard stats
router.get('/stats', adminController.getStats);

// Users
router.get('/users',     adminController.getUsers);
router.get('/users/:id', adminController.getUserById);
router.post('/users',
  [
    body('name').isLength({ min: 20, max: 60 }).withMessage('Name must be 20-60 characters'),
    body('email').isEmail().withMessage('Invalid email'),
    body('address').isLength({ max: 400 }).withMessage('Address max 400 characters'),
    body('password')
      .isLength({ min: 8, max: 16 }).withMessage('Password must be 8-16 characters')
      .matches(/[A-Z]/).withMessage('Password must have at least one uppercase letter')
      .matches(/[^a-zA-Z0-9]/).withMessage('Password must have at least one special character'),
    body('role').isIn(['user', 'admin', 'owner']).withMessage('Invalid role'),
  ],
  adminController.createUser
);
router.delete('/users/:id', adminController.deleteUser);

// Stores
router.get('/stores',     adminController.getStores);
router.post('/stores',
  [
    body('name').isLength({ min: 20, max: 60 }).withMessage('Name must be 20-60 characters'),
    body('email').isEmail().withMessage('Invalid email'),
    body('address').isLength({ max: 400 }).withMessage('Address max 400 characters'),
    body('owner_id').notEmpty().withMessage('Owner is required'),
  ],
  adminController.createStore
);
router.delete('/stores/:id', adminController.deleteStore);

// Ratings
router.get('/ratings', adminController.getRatings);

module.exports = router;
