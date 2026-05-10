const User = require('../models/User');
const Application = require('../models/Application');

const getAdminStats = async (req, res, next) => {
  try {
    const [totalUsers, totalApplications, statusBreakdown, recentUsers, monthlyRegistrations] =
      await Promise.all([
        User.countDocuments({ role: 'user' }),
        Application.countDocuments(),
        Application.aggregate([
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ]),
        User.find({ role: 'user' })
          .sort({ createdAt: -1 })
          .limit(5)
          .select('name email createdAt'),
        User.aggregate([
          { $match: { role: 'user' } },
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
          { $limit: 6 },
        ]),
      ]);

    // Applications per month trend
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const applicationsTrend = await Application.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      totalUsers,
      totalApplications,
      statusBreakdown,
      recentUsers,
      monthlyRegistrations,
      applicationsTrend,
    });
  } catch (error) {
    next(error);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;

    const query = { role: 'user' };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('name email phone createdAt')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    // Get application count per user
    const usersWithCounts = await Promise.all(
      users.map(async (user) => {
        const appCount = await Application.countDocuments({ user: user._id });
        return { ...user.toObject(), applicationCount: appCount };
      })
    );

    res.json({
      users: usersWithCounts,
      page: Number(page),
      totalPages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    next(error);
  }
};

const generateReport = async (req, res, next) => {
  try {
    const { type } = req.query;

    let report = {};

    if (type === 'status' || !type) {
      report.statusDistribution = await Application.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]);
    }

    if (type === 'monthly' || !type) {
      report.monthlyApplications = await Application.aggregate([
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$dateApplied' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 12 },
      ]);
    }

    if (type === 'top-companies' || !type) {
      report.topCompanies = await Application.aggregate([
        { $group: { _id: '$company', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]);
    }

    if (type === 'success-rate' || !type) {
      const total = await Application.countDocuments();
      const offers = await Application.countDocuments({ status: 'Offer' });
      report.successRate = total > 0 ? ((offers / total) * 100).toFixed(1) : 0;
    }

    res.json(report);
  } catch (error) {
    next(error);
  }
};

module.exports = { getAdminStats, getAllUsers, generateReport };
