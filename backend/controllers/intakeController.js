const intakeModel = require('../models/intakeModel');

const intakeController = {
  // Create Intake (admin only)
  createIntake: async (req, res) => {
    try {
      const { intake_name, year, deadline } = req.body;

      if (!intake_name || !year || !deadline) {
        return res.status(400).json({ message: 'Intake name, academic year, and deadline are required.' });
      }

      // Check year format (should be 4 digits)
      if (isNaN(year) || year < 1000 || year > 9999) {
        return res.status(400).json({ message: 'Year must be a 4-digit number.' });
      }

      const intake = await intakeModel.createIntake(intake_name, year, deadline);

      res.status(201).json({
        message: 'Intake created successfully.',
        intake
      });
    } catch (error) {
      console.error('Create intake error:', error);
      res.status(500).json({ message: 'Server error while creating intake.' });
    }
  },

  // Get All Intakes (candidates and admins can view)
  getAllIntakes: async (req, res) => {
    try {
      const intakes = await intakeModel.findAllIntakes();
      res.status(200).json(intakes);
    } catch (error) {
      console.error('Get all intakes error:', error);
      res.status(500).json({ message: 'Server error while retrieving intakes.' });
    }
  },

  // Update Intake (admin only)
  updateIntake: async (req, res) => {
    try {
      const { id } = req.params;
      const { intake_name, year, deadline } = req.body;

      if (!intake_name || !year || !deadline) {
        return res.status(400).json({ message: 'Intake name, academic year, and deadline are required.' });
      }

      // Check year format
      if (isNaN(year) || year < 1000 || year > 9999) {
        return res.status(400).json({ message: 'Year must be a 4-digit number.' });
      }

      const success = await intakeModel.updateIntake(id, intake_name, year, deadline);

      if (!success) {
        return res.status(404).json({ message: 'Intake not found.' });
      }

      res.status(200).json({ message: 'Intake updated successfully.' });
    } catch (error) {
      console.error('Update intake error:', error);
      res.status(500).json({ message: 'Server error while updating intake.' });
    }
  },

  // Delete Intake (admin only)
  deleteIntake: async (req, res) => {
    try {
      const { id } = req.params;
      const success = await intakeModel.deleteIntake(id);

      if (!success) {
        return res.status(404).json({ message: 'Intake not found.' });
      }

      res.status(200).json({ message: 'Intake deleted successfully.' });
    } catch (error) {
      console.error('Delete intake error:', error);
      res.status(500).json({ message: 'Server error while deleting intake.' });
    }
  }
};

module.exports = intakeController;
