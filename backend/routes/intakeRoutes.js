const express = require('express');
const router = express.Router();
const intakeController = require('../controllers/intakeController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// All routes require authentication
router.use(authMiddleware);

// --- Candidate & Admin Shared Features ---
// GET /api/intakes -> View intakes
router.get('/', intakeController.getAllIntakes);

// --- Admin Only Features (Protected by roleMiddleware) ---
// POST /api/intakes -> Create intake
router.post('/', roleMiddleware('admin'), intakeController.createIntake);

// PUT /api/intakes/:id -> Update intake
router.put('/:id', roleMiddleware('admin'), intakeController.updateIntake);

// DELETE /api/intakes/:id -> Delete intake
router.delete('/:id', roleMiddleware('admin'), intakeController.deleteIntake);

module.exports = router;
