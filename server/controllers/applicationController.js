const Application = require('../models/Application');
const Notification = require('../models/Notification');

const getApplications = async (req, res, next) => {
  try {
    const { search, status, sort, page = 1, limit = 10 } = req.query;

    const query = { user: req.user._id };

    // Filter by status
    if (status && status !== 'all') {
      query.status = status;
    }

    // Search by keyword (company, position, notes)
    if (search) {
      query.$or = [
        { company: { $regex: search, $options: 'i' } },
        { position: { $regex: search, $options: 'i' } },
        { notes: { $regex: search, $options: 'i' } },
      ];
    }

    // Sort
    let sortOption = { createdAt: -1 };
    if (sort === 'date-asc') sortOption = { dateApplied: 1 };
    if (sort === 'date-desc') sortOption = { dateApplied: -1 };
    if (sort === 'company') sortOption = { company: 1 };
    if (sort === 'status') sortOption = { status: 1 };

    const total = await Application.countDocuments(query);
    const applications = await Application.find(query)
      .populate('documents')
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      applications,
      page: Number(page),
      totalPages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    next(error);
  }
};

const getApplication = async (req, res, next) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate('documents');

    if (!application) {
      res.status(404);
      throw new Error('Application not found');
    }

    res.json(application);
  } catch (error) {
    next(error);
  }
};

const createApplication = async (req, res, next) => {
  try {
    const { company, position, jobLink, dateApplied, status, contact, notes } = req.body;

    if (!company || !position) {
      res.status(400);
      throw new Error('Fields cannot be empty.');
    }

    const application = await Application.create({
      user: req.user._id,
      company,
      position,
      jobLink,
      dateApplied,
      status,
      contact,
      notes,
    });

    // Create notification
    await Notification.create({
      user: req.user._id,
      title: 'Application Added',
      message: `You added a new application for ${position} at ${company}.`,
      type: 'info',
      link: `/applications/${application._id}`,
    });

    res.status(201).json(application);
  } catch (error) {
    next(error);
  }
};

const updateApplication = async (req, res, next) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!application) {
      res.status(404);
      throw new Error('Application not found');
    }

    const oldStatus = application.status;

    const updatedApplication = await Application.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('documents');

    // Notify on status change
    if (req.body.status && req.body.status !== oldStatus) {
      await Notification.create({
        user: req.user._id,
        title: 'Status Updated',
        message: `Application for ${application.position} at ${application.company} changed from ${oldStatus} to ${req.body.status}.`,
        type: 'status-update',
        link: `/applications/${application._id}`,
      });
    }

    res.json(updatedApplication);
  } catch (error) {
    next(error);
  }
};

const deleteApplication = async (req, res, next) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!application) {
      res.status(404);
      throw new Error('Application not found');
    }

    await Application.findByIdAndDelete(req.params.id);

    res.json({ message: 'Application deleted successfully' });
  } catch (error) {
    next(error);
  }
};

const addReminder = async (req, res, next) => {
  try {
    const { title, date, type } = req.body;

    const application = await Application.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!application) {
      res.status(404);
      throw new Error('Application not found');
    }

    application.reminders.push({ title, date, type });
    await application.save();

    // Create notification for reminder
    await Notification.create({
      user: req.user._id,
      title: 'Reminder Set',
      message: `Reminder "${title}" set for ${new Date(date).toLocaleDateString()}.`,
      type: 'reminder',
      link: `/applications/${application._id}`,
    });

    res.status(201).json(application);
  } catch (error) {
    next(error);
  }
};

const toggleReminder = async (req, res, next) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!application) {
      res.status(404);
      throw new Error('Application not found');
    }

    const reminder = application.reminders.id(req.params.reminderId);
    if (!reminder) {
      res.status(404);
      throw new Error('Reminder not found');
    }

    reminder.isCompleted = !reminder.isCompleted;
    await application.save();

    res.json(application);
  } catch (error) {
    next(error);
  }
};

const deleteReminder = async (req, res, next) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!application) {
      res.status(404);
      throw new Error('Application not found');
    }

    application.reminders = application.reminders.filter(
      (r) => r._id.toString() !== req.params.reminderId
    );
    await application.save();

    res.json(application);
  } catch (error) {
    next(error);
  }
};

const getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [statusCounts, totalApps, recentApps, upcomingReminders] = await Promise.all([
      Application.aggregate([
        { $match: { user: userId } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Application.countDocuments({ user: userId }),
      Application.find({ user: userId }).sort({ createdAt: -1 }).limit(5).select('company position status dateApplied'),
      Application.aggregate([
        { $match: { user: userId } },
        { $unwind: '$reminders' },
        { $match: { 'reminders.isCompleted': false, 'reminders.date': { $gte: new Date() } } },
        { $sort: { 'reminders.date': 1 } },
        { $limit: 5 },
        {
          $project: {
            company: 1,
            position: 1,
            reminder: '$reminders',
          },
        },
      ]),
    ]);

    // Monthly application trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyTrend = await Application.aggregate([
      { $match: { user: userId, dateApplied: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$dateApplied' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const stats = {
      total: totalApps,
      applied: 0,
      screening: 0,
      interview: 0,
      offer: 0,
      rejected: 0,
    };

    statusCounts.forEach((item) => {
      stats[item._id.toLowerCase()] = item.count;
    });

    res.json({
      stats,
      recentApps,
      upcomingReminders,
      monthlyTrend,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getApplications,
  getApplication,
  createApplication,
  updateApplication,
  deleteApplication,
  addReminder,
  toggleReminder,
  deleteReminder,
  getDashboardStats,
};
