const express = require('express');
const router = express.Router();
const { getAdminStats, getAllUsers, generateReport } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

router.get('/stats', getAdminStats);
router.get('/users', getAllUsers);
router.get('/reports', generateReport);

module.exports = router;
