import { useState, useEffect } from 'react';
import { getAdminStats } from '../../services/api';
import { getMonthName, formatDate, themeColors } from '../../utils/helpers';
import {
  HiOutlineUsers,
  HiOutlineBriefcase,
  HiOutlineTrendingUp,
  HiOutlineChartBar,
} from 'react-icons/hi';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from 'recharts';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await getAdminStats();
      setData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-12 h-12 border-4 border-primary-200 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const COLORS = [themeColors.statusApplied, themeColors.statusScreening, themeColors.statusInterview, themeColors.statusOffer, themeColors.statusRejected];

  const statusData = (data?.statusBreakdown || []).map((item, i) => ({
    name: item._id,
    value: item.count,
    color: COLORS[i % COLORS.length],
  }));

  const registrationData = (data?.monthlyRegistrations || []).map((item) => ({
    name: getMonthName(item._id),
    users: item.count,
  }));

  const appTrendData = (data?.applicationsTrend || []).map((item) => ({
    name: getMonthName(item._id),
    applications: item.count,
  }));

  const statCards = [
    {
      label: 'Total Users',
      value: data?.totalUsers || 0,
      icon: HiOutlineUsers,
      bg: 'linear-gradient(135deg, var(--color-status-applied), var(--color-status-applied-dark))',
    },
    {
      label: 'Total Applications',
      value: data?.totalApplications || 0,
      icon: HiOutlineBriefcase,
      bg: 'linear-gradient(135deg, var(--color-status-interview), var(--color-status-interview-dark))',
    },
    {
      label: 'Avg Apps/User',
      value:
        data?.totalUsers > 0
          ? (data.totalApplications / data.totalUsers).toFixed(1)
          : 0,
      icon: HiOutlineTrendingUp,
      bg: 'linear-gradient(135deg, var(--color-status-offer), var(--color-status-offer-dark))',
    },
    {
      label: 'Active Statuses',
      value: statusData.length,
      icon: HiOutlineChartBar,
      bg: 'linear-gradient(135deg, var(--color-status-screening), var(--color-status-screening-dark))',
    },
  ];

  return (
    <div className="space-y-6 sm:space-y-8">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[var(--color-text)]">Admin Dashboard</h1>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">System overview and analytics</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        {statCards.map((card, i) => (
          <div
            key={i}
            className="stat-card rounded-2xl p-4 sm:p-6 text-white shadow-lg"
            style={{ background: card.bg }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <card.icon className="w-6 h-6" />
              </div>
            </div>
            <p className="text-3xl font-bold">{card.value}</p>
            <p className="text-sm text-white/70 mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Applications Trend */}
        <div className="bg-[var(--color-surface)] rounded-2xl p-6 border border-[var(--color-border-light)] card-shadow">
          <h3 className="text-lg font-semibold text-[var(--color-text)] mb-6">Applications Trend</h3>
          {appTrendData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={appTrendData}>
                <defs>
                  <linearGradient id="colorAdmin" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={themeColors.secondaryLight} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={themeColors.secondaryLight} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" stroke="#9CA3AF" fontSize={12} />
                <YAxis stroke="#9CA3AF" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: 'none',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="applications"
                  stroke={themeColors.secondaryLight}
                  strokeWidth={3}
                  fill="url(#colorAdmin)"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[280px] flex items-center justify-center text-[var(--color-text-muted)]">
              No data available
            </div>
          )}
        </div>

        {/* Status Distribution */}
        <div className="bg-[var(--color-surface)] rounded-2xl p-6 border border-[var(--color-border-light)] card-shadow">
          <h3 className="text-lg font-semibold text-[var(--color-text)] mb-6">Status Distribution</h3>
          {statusData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: 'none',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-4">
                {statusData.map((item, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-[var(--color-text-secondary)]">{item.name}</span>
                    </div>
                    <span className="font-semibold text-[var(--color-text)]">{item.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-[280px] flex items-center justify-center text-[var(--color-text-muted)]">
              No data available
            </div>
          )}
        </div>
      </div>

      {/* User Registrations & Recent Users */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Registration Trend */}
        <div className="bg-[var(--color-surface)] rounded-2xl p-6 border border-[var(--color-border-light)] card-shadow">
          <h3 className="text-lg font-semibold text-[var(--color-text)] mb-6">User Registrations</h3>
          {registrationData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={registrationData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" stroke="#9CA3AF" fontSize={12} />
                <YAxis stroke="#9CA3AF" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: 'none',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  }}
                />
                <Bar dataKey="users" fill={themeColors.primaryLight} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[280px] flex items-center justify-center text-[var(--color-text-muted)]">
              No data available
            </div>
          )}
        </div>

        {/* Recent Users */}
        <div className="bg-[var(--color-surface)] rounded-2xl p-6 border border-[var(--color-border-light)] card-shadow">
          <h3 className="text-lg font-semibold text-[var(--color-text)] mb-6">Recent Users</h3>
          {(data?.recentUsers || []).length > 0 ? (
            <div className="space-y-4">
              {data.recentUsers.map((user) => (
                <div
                  key={user._id}
                  className="flex items-center gap-4 p-4 rounded-xl bg-[var(--color-surface-secondary)]"
                >
                  <div className="w-10 h-10 rounded-full gradient-bg-2 flex items-center justify-center text-white font-semibold text-sm">
                    {user.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-[var(--color-text)] truncate">{user.name}</p>
                    <p className="text-sm text-[var(--color-text-muted)] truncate">{user.email}</p>
                  </div>
                  <p className="text-xs text-[var(--color-text-muted)] shrink-0">{formatDate(user.createdAt)}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[var(--color-text-muted)] text-center py-8">No users yet</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
