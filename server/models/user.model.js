const pool = require('../config/db');
const bcrypt = require('bcryptjs');

const UserModel = {

  async findByEmail(email) {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    return result.rows[0];
  },

  async findById(id) {
    const result = await pool.query(
      'SELECT id, name, email, address, role, created_at FROM users WHERE id = $1',
      [id]
    );
    return result.rows[0];
  },

  async create({ name, email, password, address, role = 'user' }) {
    const hashed = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO users (name, email, password, address, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, address, role, created_at`,
      [name, email, hashed, address, role]
    );
    return result.rows[0];
  },

  async updatePassword(id, newPassword) {
    const hashed = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE users SET password = $1 WHERE id = $2', [hashed, id]);
  },

  async getAll({ name, email, address, role } = {}) {
    let query = `SELECT id, name, email, address, role, created_at FROM users WHERE 1=1`;
    const params = [];
    let idx = 1;

    if (name)    { query += ` AND name ILIKE $${idx++}`;    params.push(`%${name}%`); }
    if (email)   { query += ` AND email ILIKE $${idx++}`;   params.push(`%${email}%`); }
    if (address) { query += ` AND address ILIKE $${idx++}`; params.push(`%${address}%`); }
    if (role)    { query += ` AND role = $${idx++}`;         params.push(role); }

    query += ' ORDER BY name ASC';
    const result = await pool.query(query, params);
    return result.rows;
  },

  async delete(id) {
    await pool.query('DELETE FROM users WHERE id = $1', [id]);
  },

  async comparePassword(plain, hashed) {
    return bcrypt.compare(plain, hashed);
  }
};

module.exports = UserModel;
