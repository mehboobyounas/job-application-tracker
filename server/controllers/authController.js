const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const Notification = require('../models/Notification');

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Fields cannot be empty.');
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      res.status(400);
      throw new Error('Account already exists.');
    }

    const user = await User.create({ name, email, password });

    // Create welcome notification
    await Notification.create({
      user: user._id,
      title: 'Welcome!',
      message: 'Welcome to Job Application Tracker. Start adding your job applications to stay organized!',
      type: 'system',
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      coverPhoto: user.coverPhoto,
      theme: user.theme,
      darkMode: user.darkMode,
      sidebarStyle: user.sidebarStyle,
      customColor: user.customColor,
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400);
      throw new Error('Fields cannot be empty.');
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      res.status(401);
      throw new Error('Incorrect Email or Password.');
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      coverPhoto: user.coverPhoto,
      theme: user.theme,
      darkMode: user.darkMode,
      sidebarStyle: user.sidebarStyle,
      customColor: user.customColor,
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.json(user);
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe };
