const express = require('express');
const router = express.Router();
const {
  createRegistration,
  getRegistrations,
  getRegistration,
  updateRegistration,
  deleteRegistration,
  getRegistrationStats,
  verifyRegistration
} = require('../controllers/registrationController');

// Public routes
router.post('/', createRegistration);
router.get('/stats', getRegistrationStats);
router.get('/verify/:code', verifyRegistration);

// Admin routes (Add authentication middleware later)
router.get('/', getRegistrations);
router.get('/:id', getRegistration);
router.put('/:id', updateRegistration);
router.delete('/:id', deleteRegistration);

module.exports = router;