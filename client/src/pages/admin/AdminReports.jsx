import { useState, useEffect } from 'react';
import { getAdminReports } from '../../services/api';
import { getMonthName, themeColors } from '../../utils/helpers';
import toast from 'react-hot-toast';
import { HiOutlineChartBar, HiOutlineRefresh } from 'react-icons/hi';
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
} from 'recharts';

const AdminReports = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReport();
  }, []);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const { data } = await getAdminReports();
      setReport(data);
    } catch (err) {
      toast.error('Error generating report. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  const COLORS = [themeColors.statusApplied, themeColors.statusScreening, themeColors.statusInterview, themeColors.statusOffer, themeColors.statusRejected, '#EC4899', '#14B8A6', '#F97316'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-12 h-12 border-4 border-primary-200 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const statusData = (report?.statusDistribution || []).map((item, i) => ({
    name: item._id,
    value: item.count,
    color: COLORS[i % COLORS.length],
  }));

  const monthlyData = (report?.monthlyApplications || []).map((item) => ({
    name: getMonthName(item._id),
    applications: item.count,
  }));

  const topCompanies = (report?.topCompanies || []).map((item, i) => ({
    name: item._id,
    count: item.count,
    color: COLORS[i % COLORS.length],
  }));

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--color-text)]">Analytics Reports</h1>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">Comprehensive system analytics and insights</p>
        </div>
        <button onClick={fetchReport} className="btn-secondary flex items-center gap-2 shrink-0">
          <HiOutlineRefresh className="w-5 h-5" />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      {/* Success Rate Card */}
      <div className="rounded-2xl p-5 sm:p-8 text-white shadow-lg" style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-primary-dark))' }}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/70 text-sm font-medium">Overall Success Rate</p>
            <p className="text-3xl sm:text-5xl font-bold mt-2">{report?.successRate || 0}%</p>
            <p className="text-white/60 text-sm mt-2">
              Percentage of applications that resulted in an offer
            </p>
          </div>
          <div className="w-14 h-14 sm:w-20 sm:h-20 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm shrink-0">
            <HiOutlineChartBar className="w-7 h-7 sm:w-10 sm:h-10" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <div className="bg-[var(--color-surface)] rounded-2xl p-6 border border-[var(--color-border-light)] card-shadow">
          <h3 className="text-lg font-semibold text-[var(--color-text)] mb-6">Applications by Status</h3>
          {statusData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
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
              <div className="grid grid-cols-2 gap-2 mt-4">
                {statusData.map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <div
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-[var(--color-text-secondary)]">{item.name}</span>
                    <span className="font-semibold text-[var(--color-text)] ml-auto">{item.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-[var(--color-text-muted)]">
              No data available
            </div>
          )}
        </div>

        {/* Monthly Applications */}
        <div className="bg-[var(--color-surface)] rounded-2xl p-6 border border-[var(--color-border-light)] card-shadow">
          <h3 className="text-lg font-semibold text-[var(--color-text)] mb-6">Monthly Applications</h3>
          {monthlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={monthlyData}>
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
                <Bar dataKey="applications" fill={themeColors.primaryLight} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[350px] flex items-center justify-center text-[var(--color-text-muted)]">
              No data available
            </div>
          )}
        </div>
      </div>

      {/* Top Companies */}
      <div className="bg-[var(--color-surface)] rounded-2xl p-6 border border-[var(--color-border-light)] card-shadow">
        <h3 className="text-lg font-semibold text-[var(--color-text)] mb-6">Top Companies (Most Applications)</h3>
        {topCompanies.length > 0 ? (
          <div className="space-y-4">
            {topCompanies.map((company, i) => {
              const maxCount = topCompanies[0]?.count || 1;
              const percentage = (company.count / maxCount) * 100;

              return (
                <div key={i} className="flex items-center gap-4">
                  <span className="text-sm font-medium text-[var(--color-text-secondary)] w-32 truncate">
                    {company.name}
                  </span>
                  <div className="flex-1 h-8 bg-[var(--color-surface-tertiary)] rounded-lg overflow-hidden">
                    <div
                      className="h-full rounded-lg flex items-center px-3 transition-all duration-500"
                      style={{
                        width: `${percentage}%`,
                        background: `linear-gradient(135deg, ${company.color}, ${company.color}CC)`,
                      }}
                    >
                      <span className="text-xs font-semibold text-white">{company.count}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-[var(--color-text-muted)] text-center py-8">No data available</p>
        )}
      </div>
    </div>
  );
};

export default AdminReports;
