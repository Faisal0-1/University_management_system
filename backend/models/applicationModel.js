const db = require('../config/db');

const applicationModel = {
  // Submit a new application
  createApplication: async (userId, program, faculty, academicLevel, statement) => {
    const [result] = await db.query(
      'INSERT INTO applications (user_id, program, faculty, academic_level, statement, status) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, program, faculty, academicLevel, statement, 'Pending']
    );
    return {
      id: result.insertId,
      userId,
      program,
      faculty,
      academicLevel,
      statement,
      status: 'Pending'
    };
  },

  // View own applications (candidate)
  findMyApplications: async (userId) => {
    const [rows] = await db.query(
      'SELECT * FROM applications WHERE user_id = ? ORDER BY submitted_at DESC',
      [userId]
    );
    return rows;
  },

  // View a specific application by ID
  findApplicationById: async (id) => {
    const [rows] = await db.query(
      `SELECT a.*, u.full_name as applicant_name, u.email as applicant_email 
       FROM applications a 
       JOIN users u ON a.user_id = u.id 
       WHERE a.id = ?`,
      [id]
    );
    return rows[0];
  },

  // View all applications (admin dashboard - joined with user info)
  findAllApplications: async () => {
    const [rows] = await db.query(
      `SELECT a.*, u.full_name as applicant_name, u.email as applicant_email 
       FROM applications a 
       JOIN users u ON a.user_id = u.id 
       ORDER BY a.submitted_at DESC`
    );
    return rows;
  },

  // Update application status (admin)
  updateApplicationStatus: async (id, status) => {
    const [result] = await db.query(
      'UPDATE applications SET status = ? WHERE id = ?',
      [status, id]
    );
    return result.affectedRows > 0;
  },

  // Delete an application (admin)
  deleteApplication: async (id) => {
    const [result] = await db.query('DELETE FROM applications WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
};

module.exports = applicationModel;
