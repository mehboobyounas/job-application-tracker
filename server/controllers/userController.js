const User = require('../models/User');
const path = require('path');
const fs = require('fs');

const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    user.name = req.body.name || user.name;
    user.phone = req.body.phone || user.phone;
    user.bio = req.body.bio || user.bio;
    user.careerPreferences = req.body.careerPreferences || user.careerPreferences;

    if (req.body.password) {
      user.password = req.body.password;
    }

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      phone: updatedUser.phone,
      bio: updatedUser.bio,
      careerPreferences: updatedUser.careerPreferences,
      role: updatedUser.role,
      avatar: updatedUser.avatar,
      coverPhoto: updatedUser.coverPhoto,
      notificationPreferences: updatedUser.notificationPreferences,
    });
  } catch (error) {
    next(error);
  }
};

const updateNotificationPreferences = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    user.notificationPreferences = {
      ...user.notificationPreferences,
      ...req.body,
    };

    const updatedUser = await user.save();

    res.json({
      notificationPreferences: updatedUser.notificationPreferences,
    });
  } catch (error) {
    next(error);
  }
};

const updateAppearance = async (req, res, next) => {
  try {
    const { theme, darkMode, sidebarStyle, customColor } = req.body;
    const validThemes = ['indigo', 'emerald', 'rose', 'amber', 'ocean', 'custom'];
    const validSidebarStyles = ['gradient', 'solid', 'minimal'];

    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    if (theme !== undefined) {
      if (!validThemes.includes(theme)) {
        res.status(400);
        throw new Error('Invalid theme');
      }
      user.theme = theme;
    }

    if (darkMode !== undefined) {
      user.darkMode = darkMode;
    }

    if (sidebarStyle !== undefined) {
      if (!validSidebarStyles.includes(sidebarStyle)) {
        res.status(400);
        throw new Error('Invalid sidebar style');
      }
      user.sidebarStyle = sidebarStyle;
    }

    if (customColor !== undefined) {
      user.customColor = customColor;
    }

    await user.save();

    res.json({
      theme: user.theme,
      darkMode: user.darkMode,
      sidebarStyle: user.sidebarStyle,
      customColor: user.customColor,
    });
  } catch (error) {
    next(error);
  }
};

const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400);
      throw new Error('Please select an image.');
    }

    if (!req.file.mimetype.startsWith('image/')) {
      fs.unlinkSync(req.file.path);
      res.status(400);
      throw new Error('Only image files are allowed.');
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      fs.unlinkSync(req.file.path);
      res.status(404);
      throw new Error('User not found');
    }

    // Delete old avatar file
    if (user.avatar) {
      const oldPath = path.join(__dirname, '..', 'uploads', user.avatar);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    user.avatar = req.file.filename;
    await user.save();

    res.json({ avatar: user.avatar });
  } catch (error) {
    next(error);
  }
};

const deleteAvatar = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    if (user.avatar) {
      const filePath = path.join(__dirname, '..', 'uploads', user.avatar);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    user.avatar = '';
    await user.save();

    res.json({ avatar: '' });
  } catch (error) {
    next(error);
  }
};

const uploadCover = async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400);
      throw new Error('Please select an image.');
    }

    if (!req.file.mimetype.startsWith('image/')) {
      fs.unlinkSync(req.file.path);
      res.status(400);
      throw new Error('Only image files are allowed.');
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      fs.unlinkSync(req.file.path);
      res.status(404);
      throw new Error('User not found');
    }

    if (user.coverPhoto) {
      const oldPath = path.join(__dirname, '..', 'uploads', user.coverPhoto);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    user.coverPhoto = req.file.filename;
    await user.save();

    res.json({ coverPhoto: user.coverPhoto });
  } catch (error) {
    next(error);
  }
};

const deleteCover = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    if (user.coverPhoto) {
      const filePath = path.join(__dirname, '..', 'uploads', user.coverPhoto);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    user.coverPhoto = '';
    await user.save();

    res.json({ coverPhoto: '' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  updateProfile,
  updateNotificationPreferences,
  updateAppearance,
  uploadAvatar,
  deleteAvatar,
  uploadCover,
  deleteCover,
};
