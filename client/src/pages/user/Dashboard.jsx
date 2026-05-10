import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDashboardStats } from '../../services/api';
import { getStatusColor, formatDate, getMonthName, themeColors } from '../../utils/helpers';
import {
  HiOutlineBriefcase,
  HiOutlineClipboardCheck,
  HiOutlineStar,
  HiOutlineXCircle,
  HiOutlineClock,
  HiOutlinePlus,
} from 'react-icons/hi';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart,
} from 'recharts';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await getDashboardStats();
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

  const stats = data?.stats || {};
  const pieData = [
    { name: 'Applied', value: stats.applied || 0, color: themeColors.statusApplied },
    { name: 'Screening', value: stats.screening || 0, color: themeColors.statusScreening },
    { name: 'Interview', value: stats.interview || 0, color: themeColors.statusInterview },
    { name: 'Offer', value: stats.offer || 0, color: themeColors.statusOffer },
    { name: 'Rejected', value: stats.rejected || 0, color: themeColors.statusRejected },
  ].filter((d) => d.value > 0);

  const monthlyData = (data?.monthlyTrend || []).map((item) => ({
    name: getMonthName(item._id),
    applications: item.count,
  }));

  const statCards = [
    {
      label: 'Total Applications',
      value: stats.total || 0,
      icon: HiOutlineBriefcase,
      bg: 'linear-gradient(135deg, var(--color-status-applied), var(--color-status-applied-dark))',
    },
    {
      label: 'In Screening',
      value: stats.screening || 0,
      icon: HiOutlineClipboardCheck,
      bg: 'linear-gradient(135deg, var(--color-status-screening), var(--color-status-screening-dark))',
    },
    {
      label: 'Interviews',
      value: stats.interview || 0,
      icon: HiOutlineClock,
      bg: 'linear-gradient(135deg, var(--color-status-interview), var(--color-status-interview-dark))',
    },
    {
      label: 'Offers',
      value: stats.offer || 0,
      icon: HiOutlineStar,
      bg: 'linear-gradient(135deg, var(--color-status-offer), var(--color-status-offer-dark))',
    },
  ];

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Welcome & Quick Action */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--color-text)]">Dashboard</h1>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">Here's your application overview</p>
        </div>
        <button
          onClick={() => navigate('/applications/new')}
          className="btn-primary flex items-center gap-2 shrink-0"
        >
          <HiOutlinePlus className="w-5 h-5" />
          <span className="hidden sm:inline">Add Application</span>
          <span className="sm:hidden">Add</span>
        </button>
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

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Trend */}
        <div className="lg:col-span-2 bg-[var(--color-surface)] rounded-2xl p-6 border border-[var(--color-border-light)] card-shadow">
          <h3 className="text-lg font-semibold text-[var(--color-text)] mb-6">Application Trend</h3>
          {monthlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="colorApps" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={themeColors.primaryLight} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={themeColors.primaryLight} stopOpacity={0} />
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
                  stroke={themeColors.primaryLight}
                  strokeWidth={3}
                  fill="url(#colorApps)"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[280px] flex items-center justify-center text-[var(--color-text-muted)]">
              <p>No data yet. Start adding applications!</p>
            </div>
          )}
        </div>

        {/* Status Pie Chart */}
        <div className="bg-[var(--color-surface)] rounded-2xl p-6 border border-[var(--color-border-light)] card-shadow">
          <h3 className="text-lg font-semibold text-[var(--color-text)] mb-6">Status Distribution</h3>
          {pieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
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
                {pieData.map((item, i) => (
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
              <p>No applications yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Applications */}
        <div className="bg-[var(--color-surface)] rounded-2xl p-6 border border-[var(--color-border-light)] card-shadow">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-[var(--color-text)]">Recent Applications</h3>
            <button
              onClick={() => navigate('/applications')}
              className="text-sm text-primary hover:text-primary-dark font-medium"
            >
              View All
            </button>
          </div>
          {(data?.recentApps || []).length > 0 ? (
            <div className="space-y-4">
              {data.recentApps.map((app) => (
                <div
                  key={app._id}
                  onClick={() => navigate(`/applications/${app._id}`)}
                  className="flex items-center justify-between p-4 rounded-xl hover:bg-[var(--color-surface-secondary)] cursor-pointer transition-colors border border-[var(--color-border-light)]"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center text-primary font-bold text-sm">
                      {app.company?.charAt(0)?.toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-[var(--color-text)]">{app.position}</p>
                      <p className="text-sm text-[var(--color-text-muted)]">{app.company}</p>
                    </div>
                  </div>
                  <span
                    className="badge"
                    style={{
                      backgroundColor: getStatusColor(app.status) + '20',
                      color: getStatusColor(app.status),
                    }}
                  >
                    {app.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[var(--color-text-muted)] text-center py-8">No applications yet</p>
          )}
        </div>

        {/* Upcoming Reminders */}
        <div className="bg-[var(--color-surface)] rounded-2xl p-6 border border-[var(--color-border-light)] card-shadow">
          <h3 className="text-lg font-semibold text-[var(--color-text)] mb-6">Upcoming Reminders</h3>
          {(data?.upcomingReminders || []).length > 0 ? (
            <div className="space-y-4">
              {data.upcomingReminders.map((item, i) => (
                <div
                  key={i}
                  className="flex items-start gap-4 p-4 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-100"
                >
                  <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-amber-600 shrink-0">
                    <HiOutlineClock className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-medium text-[var(--color-text)]">{item.reminder?.title}</p>
                    <p className="text-sm text-[var(--color-text-muted)]">
                      {item.company} - {item.position}
                    </p>
                    <p className="text-xs text-amber-600 font-medium mt-1">
                      {formatDate(item.reminder?.date)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[var(--color-text-muted)] text-center py-8">No upcoming reminders</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
