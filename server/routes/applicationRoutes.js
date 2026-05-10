const express = require('express');
const router = express.Router();
const {
  getApplications,
  getApplication,
  createApplication,
  updateApplication,
  deleteApplication,
  addReminder,
  toggleReminder,
  deleteReminder,
  getDashboardStats,
} = require('../controllers/applicationController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/stats/dashboard', getDashboardStats);
router.route('/').get(getApplications).post(createApplication);
router.route('/:id').get(getApplication).put(updateApplication).delete(deleteApplication);
router.post('/:id/reminders', addReminder);
router.put('/:id/reminders/:reminderId', toggleReminder);
router.delete('/:id/reminders/:reminderId', deleteReminder);

module.exports = router;
