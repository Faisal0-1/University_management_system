const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/applicationController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// All routes require authentication
router.use(authMiddleware);

// --- Candidate Features ---
// POST /api/applications -> Submit application
router.post('/', applicationController.submitApplication);

// GET /api/applications/my -> View own applications
router.get('/my', applicationController.getMyApplications);

// GET /api/applications/:id -> Track individual application status
router.get('/:id', applicationController.getApplicationById);


// --- Admin Features (Protected by roleMiddleware) ---
// GET /api/applications -> View all applications
router.get('/', roleMiddleware('admin'), applicationController.getAllApplications);

// PUT /api/applications/:id/status -> Approve/Reject application
router.put('/:id/status', roleMiddleware('admin'), applicationController.updateStatus);

// DELETE /api/applications/:id -> Delete application
router.delete('/:id', roleMiddleware('admin'), applicationController.deleteApplication);

module.exports = router;
