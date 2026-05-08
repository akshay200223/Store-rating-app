const StoreModel  = require('../models/store.model');
const RatingModel = require('../models/rating.model');

const getMyStore = async (req, res) => {
  try {
    const store = await StoreModel.findByOwnerId(req.user.id);
    if (!store) {
      return res.status(404).json({ message: 'No store found for this owner' });
    }
    res.json(store);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const getStoreRatings = async (req, res) => {
  try {
    const store = await StoreModel.findByOwnerId(req.user.id);
    if (!store) {
      return res.status(404).json({ message: 'No store found for this owner' });
    }

    const ratings = await RatingModel.getByStore(store.id);
    res.json(ratings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getMyStore, getStoreRatings };
