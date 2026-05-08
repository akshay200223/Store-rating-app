const express = require('express');
const router  = express.Router();
const { body } = require('express-validator');
const userController = require('../controllers/user.controller');
const auth = require('../middleware/auth');
const role = require('../middleware/role');

router.use(auth, role('user'));

router.get('/stores', userController.getStores);

router.post('/ratings',
  [
    body('storeId').notEmpty().withMessage('Store ID required'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  ],
  userController.submitRating
);

router.put('/ratings/:id',
  [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  ],
  userController.updateRating
);

module.exports = router;
