const db = require('../config/db');

const intakeModel = {
  // Create a new intake
  createIntake: async (intakeName, year, deadline) => {
    const [result] = await db.query(
      'INSERT INTO intakes (intake_name, year, deadline) VALUES (?, ?, ?)',
      [intakeName, year, deadline]
    );
    return { id: result.insertId, intakeName, year, deadline };
  },

  // Read all intakes
  findAllIntakes: async () => {
    const [rows] = await db.query('SELECT * FROM intakes ORDER BY deadline ASC');
    return rows;
  },

  // Update an existing intake
  updateIntake: async (id, intakeName, year, deadline) => {
    const [result] = await db.query(
      'UPDATE intakes SET intake_name = ?, year = ?, deadline = ? WHERE id = ?',
      [intakeName, year, deadline, id]
    );
    return result.affectedRows > 0;
  },

  // Delete an intake
  deleteIntake: async (id) => {
    const [result] = await db.query('DELETE FROM intakes WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
};

module.exports = intakeModel;
