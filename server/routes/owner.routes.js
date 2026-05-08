const express = require('express');
const router  = express.Router();
const ownerController = require('../controllers/owner.controller');
const auth = require('../middleware/auth');
const role = require('../middleware/role');

router.use(auth, role('owner'));

router.get('/store', ownerController.getMyStore);

router.get('/ratings', ownerController.getStoreRatings);

module.exports = router;
