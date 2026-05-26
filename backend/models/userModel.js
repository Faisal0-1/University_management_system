const db = require('../config/db');

const userModel = {
  // Find a user by email
  findByEmail: async (email) => {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0];
  },

  // Find a user by ID
  findById: async (id) => {
    const [rows] = await db.query('SELECT id, full_name, email, role, created_at FROM users WHERE id = ?', [id]);
    return rows[0];
  },

  // Create a new user
  createUser: async (fullName, email, password, role = 'candidate') => {
    const [result] = await db.query(
      'INSERT INTO users (full_name, email, password, role) VALUES (?, ?, ?, ?)',
      [fullName, email, password, role]
    );
    return { id: result.insertId, fullName, email, role };
  }
};

module.exports = userModel;
