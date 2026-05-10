const express = require('express');
const router = express.Router();
const {
  updateProfile,
  updateNotificationPreferences,
  updateAppearance,
  uploadAvatar,
  deleteAvatar,
  uploadCover,
  deleteCover,
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const upload = require('../config/multer');

router.put('/profile', protect, updateProfile);
router.put('/notifications', protect, updateNotificationPreferences);
router.put('/appearance', protect, updateAppearance);
router.put('/avatar', protect, upload.single('avatar'), uploadAvatar);
router.delete('/avatar', protect, deleteAvatar);
router.put('/cover', protect, upload.single('cover'), uploadCover);
router.delete('/cover', protect, deleteCover);

module.exports = router;
