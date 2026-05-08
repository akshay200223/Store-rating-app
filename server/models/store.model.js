const pool = require('../config/db');

const StoreModel = {

  async create({ name, email, address, owner_id }) {
    const result = await pool.query(
      `INSERT INTO stores (name, email, address, owner_id)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [name, email, address, owner_id]
    );
    return result.rows[0];
  },

  async findById(id) {
    const result = await pool.query(
      `SELECT s.*, COALESCE(AVG(r.rating), 0) AS avg_rating
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       WHERE s.id = $1
       GROUP BY s.id`,
      [id]
    );
    return result.rows[0];
  },

  async findByOwnerId(owner_id) {
    const result = await pool.query(
      `SELECT s.*, COALESCE(AVG(r.rating), 0) AS avg_rating
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       WHERE s.owner_id = $1
       GROUP BY s.id`,
      [owner_id]
    );
    return result.rows[0];
  },

  // Get all stores with optional search and the requesting user's rating
  async getAll({ search, userId } = {}) {
    let query = `
      SELECT
        s.id,
        s.name,
        s.email,
        s.address,
        COALESCE(AVG(r.rating), 0) AS avg_rating,
        ur.rating AS user_rating,
        ur.id     AS user_rating_id
      FROM stores s
      LEFT JOIN ratings r  ON r.store_id = s.id
      LEFT JOIN ratings ur ON ur.store_id = s.id AND ur.user_id = $1
    `;
    const params = [userId || null];
    let idx = 2;

    if (search) {
      query += ` WHERE (s.name ILIKE $${idx} OR s.address ILIKE $${idx})`;
      params.push(`%${search}%`);
      idx++;
    }

    query += ' GROUP BY s.id, ur.rating, ur.id ORDER BY s.name ASC';

    const result = await pool.query(query, params);
    return result.rows;
  },

  async getAllForAdmin({ name, email, address } = {}) {
    let query = `
      SELECT s.*, COALESCE(AVG(r.rating), 0) AS avg_rating
      FROM stores s
      LEFT JOIN ratings r ON r.store_id = s.id
      WHERE 1=1
    `;
    const params = [];
    let idx = 1;

    if (name)    { query += ` AND s.name ILIKE $${idx++}`;    params.push(`%${name}%`); }
    if (email)   { query += ` AND s.email ILIKE $${idx++}`;   params.push(`%${email}%`); }
    if (address) { query += ` AND s.address ILIKE $${idx++}`; params.push(`%${address}%`); }

    query += ' GROUP BY s.id ORDER BY s.name ASC';
    const result = await pool.query(query, params);
    return result.rows;
  },

  async delete(id) {
    await pool.query('DELETE FROM stores WHERE id = $1', [id]);
  }
};

module.exports = StoreModel;
