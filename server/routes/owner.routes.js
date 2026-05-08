const express = require('express');
const router  = express.Router();
const ownerController = require('../controllers/owner.controller');
const auth = require('../middleware/auth');
const role = require('../middleware/role');

router.use(auth, role('owner'));

// Get owner's store info
router.get('/store', ownerController.getMyStore);

// Get all ratings submitted for owner's store
router.get('/ratings', ownerController.getStoreRatings);

module.exports = router;
