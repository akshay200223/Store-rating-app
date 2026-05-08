const { validationResult } = require('express-validator');
const StoreModel  = require('../models/store.model');
const RatingModel = require('../models/rating.model');

// GET /api/user/stores
const getStores = async (req, res) => {
  try {
    const { search, sortBy = 'name', order = 'asc' } = req.query;
    const stores = await StoreModel.getAll({ search, userId: req.user.id });

    const sorted = [...stores].sort((a, b) => {
      const aVal = (a[sortBy] || '').toString().toLowerCase();
      const bVal = (b[sortBy] || '').toString().toLowerCase();
      return order === 'desc' ? bVal.localeCompare(aVal) : aVal.localeCompare(bVal);
    });

    res.json(sorted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// POST /api/user/ratings
const submitRating = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }

  const { storeId, rating } = req.body;

  try {
    const existing = await RatingModel.findByUserAndStore(req.user.id, storeId);
    if (existing) {
      return res.status(409).json({ message: 'You have already rated this store. Use update instead.' });
    }

    const newRating = await RatingModel.create({
      user_id: req.user.id,
      store_id: storeId,
      rating,
    });

    res.status(201).json(newRating);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// PUT /api/user/ratings/:id
const updateRating = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }

  try {
    const updated = await RatingModel.update(req.params.id, req.body.rating);
    if (!updated) return res.status(404).json({ message: 'Rating not found' });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getStores, submitRating, updateRating };
