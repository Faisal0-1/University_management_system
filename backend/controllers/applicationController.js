const applicationModel = require('../models/applicationModel');

const applicationController = {
  // Submit Application (candidate)
  submitApplication: async (req, res) => {
    try {
      const { program, faculty, academic_level, statement } = req.body;
      const userId = req.user.id;

      if (!program || !faculty || !academic_level || !statement) {
        return res.status(400).json({ message: 'All application fields are required.' });
      }

      const application = await applicationModel.createApplication(
        userId,
        program,
        faculty,
        academic_level,
        statement
      );

      res.status(201).json({
        message: 'Application submitted successfully.',
        application
      });
    } catch (error) {
      console.error('Submit application error:', error);
      res.status(500).json({ message: 'Server error while submitting application.' });
    }
  },

  // View Own Applications (candidate)
  getMyApplications: async (req, res) => {
    try {
      const userId = req.user.id;
      const applications = await applicationModel.findMyApplications(userId);
      res.status(200).json(applications);
    } catch (error) {
      console.error('Get my applications error:', error);
      res.status(500).json({ message: 'Server error while retrieving your applications.' });
    }
  },

  // View Single Application by ID (candidate must own it, admin can view any)
  getApplicationById: async (req, res) => {
    try {
      const { id } = req.params;
      const application = await applicationModel.findApplicationById(id);

      if (!application) {
        return res.status(404).json({ message: 'Application not found.' });
      }

      // Check authorization: if user is not admin, they must own the application
      if (req.user.role !== 'admin' && application.user_id !== req.user.id) {
        return res.status(403).json({ message: 'Forbidden: You do not have permission to view this application.' });
      }

      res.status(200).json(application);
    } catch (error) {
      console.error('Get application by ID error:', error);
      res.status(500).json({ message: 'Server error while retrieving application details.' });
    }
  },

  // View All Applications (admin only)
  getAllApplications: async (req, res) => {
    try {
      const applications = await applicationModel.findAllApplications();
      res.status(200).json(applications);
    } catch (error) {
      console.error('Get all applications error:', error);
      res.status(500).json({ message: 'Server error while retrieving applications.' });
    }
  },

  // Update Application Status (admin only)
  updateStatus: async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!status || !['Pending', 'Approved', 'Rejected'].includes(status)) {
        return res.status(400).json({ message: 'Invalid status. Must be Pending, Approved, or Rejected.' });
      }

      const success = await applicationModel.updateApplicationStatus(id, status);
      if (!success) {
        return res.status(404).json({ message: 'Application not found or no status change.' });
      }

      res.status(200).json({ message: `Application status successfully updated to ${status}.` });
    } catch (error) {
      console.error('Update status error:', error);
      res.status(500).json({ message: 'Server error while updating status.' });
    }
  },

  // Delete Application (admin only)
  deleteApplication: async (req, res) => {
    try {
      const { id } = req.params;
      const success = await applicationModel.deleteApplication(id);

      if (!success) {
        return res.status(404).json({ message: 'Application not found.' });
      }

      res.status(200).json({ message: 'Application deleted successfully.' });
    } catch (error) {
      console.error('Delete application error:', error);
      res.status(500).json({ message: 'Server error while deleting application.' });
    }
  }
};

module.exports = applicationController;
