const pool = require('../config/db');

const RatingModel = {

  async findByUserAndStore(user_id, store_id) {
    const result = await pool.query(
      'SELECT * FROM ratings WHERE user_id = $1 AND store_id = $2',
      [user_id, store_id]
    );
    return result.rows[0];
  },

  async create({ user_id, store_id, rating }) {
    const result = await pool.query(
      `INSERT INTO ratings (user_id, store_id, rating)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [user_id, store_id, rating]
    );
    return result.rows[0];
  },

  async update(id, rating) {
    const result = await pool.query(
      'UPDATE ratings SET rating = $1 WHERE id = $2 RETURNING *',
      [rating, id]
    );
    return result.rows[0];
  },

  async getAll() {
    const result = await pool.query(
      `SELECT r.id, r.rating, r.created_at,
              u.name AS user_name, u.email AS user_email,
              s.name AS store_name
       FROM ratings r
       JOIN users  u ON u.id = r.user_id
       JOIN stores s ON s.id = r.store_id
       ORDER BY r.created_at DESC`
    );
    return result.rows;
  },

  // ratings for a specific store (owner view)
  async getByStore(store_id) {
    const result = await pool.query(
      `SELECT r.id, r.rating, r.created_at,
              u.name AS user_name, u.email AS user_email
       FROM ratings r
       JOIN users u ON u.id = r.user_id
       WHERE r.store_id = $1
       ORDER BY r.created_at DESC`,
      [store_id]
    );
    return result.rows;
  }
};

module.exports = RatingModel;
