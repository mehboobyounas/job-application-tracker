import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getApplications, deleteApplication } from '../../services/api';
import { getStatusBadgeClass, formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';
import {
  HiOutlinePlus,
  HiOutlineSearch,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineEye,
  HiOutlineBriefcase,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
} from 'react-icons/hi';

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    fetchApplications();
  }, [search, statusFilter, sortBy, page]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const { data } = await getApplications({
        search,
        status: statusFilter,
        sort: sortBy,
        page,
        limit: 10,
      });
      setApplications(data.applications);
      setTotalPages(data.totalPages);
      setTotal(data.total);
    } catch (err) {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this application?')) return;

    try {
      await deleteApplication(id);
      toast.success('Application deleted successfully');
      fetchApplications();
    } catch (err) {
      toast.error('Failed to delete application');
    }
  };

  const statuses = ['all', 'Applied', 'Screening', 'Interview', 'Offer', 'Rejected'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--color-text)]">My Applications</h1>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">{total} total applications</p>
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

      {/* Filters */}
      <div className="bg-[var(--color-surface)] rounded-2xl p-4 sm:p-6 border border-[var(--color-border-light)] card-shadow">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="relative flex-1">
            <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-muted)]" />
            <input
              type="text"
              placeholder="Search by company, position, or notes..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="input-field pl-10"
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="input-field w-auto min-w-[150px]"
          >
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s === 'all' ? 'All Statuses' : s}
              </option>
            ))}
          </select>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="input-field w-auto min-w-[150px]"
          >
            <option value="date-desc">Newest First</option>
            <option value="date-asc">Oldest First</option>
            <option value="company">Company A-Z</option>
            <option value="status">Status</option>
          </select>
        </div>
      </div>

      {/* Applications Table */}
      <div className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border-light)] card-shadow overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-10 h-10 border-4 border-primary-200 border-t-primary rounded-full animate-spin" />
          </div>
        ) : applications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-[var(--color-text-muted)]">
            <HiOutlineBriefcase className="w-16 h-16 mb-4 text-[var(--color-text-muted)]" />
            <p className="text-lg font-medium text-[var(--color-text-muted)]">No applications found</p>
            <p className="text-sm mt-1">Start by adding your first job application</p>
            <button
              onClick={() => navigate('/applications/new')}
              className="btn-primary mt-6 flex items-center gap-2"
            >
              <HiOutlinePlus className="w-5 h-5" />
              Add Application
            </button>
          </div>
        ) : (
          <>
            {/* Mobile: Card layout */}
            <div className="md:hidden divide-y divide-[var(--color-border-light)]">
              {applications.map((app) => (
                <div
                  key={app._id}
                  onClick={() => navigate(`/applications/${app._id}`)}
                  className="p-4 hover:bg-[var(--color-surface-secondary)] cursor-pointer transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                        {app.company?.charAt(0)?.toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-[var(--color-text)] truncate">{app.company}</p>
                        <p className="text-sm text-[var(--color-text-secondary)] truncate">{app.position}</p>
                      </div>
                    </div>
                    <span className={`badge shrink-0 ${getStatusBadgeClass(app.status)}`}>
                      {app.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-3 pl-[52px]">
                    <p className="text-xs text-[var(--color-text-muted)]">{formatDate(app.dateApplied)}</p>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/applications/${app._id}/edit`);
                        }}
                        className="p-1.5 rounded-lg hover:bg-amber-50 text-amber-600 transition-colors"
                      >
                        <HiOutlinePencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => handleDelete(app._id, e)}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                      >
                        <HiOutlineTrash className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop: Table layout */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-[var(--color-surface-secondary)] border-b border-[var(--color-border-light)]">
                    <th className="text-left px-6 py-4 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                      Company
                    </th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                      Position
                    </th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                      Date Applied
                    </th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                      Status
                    </th>
                    <th className="text-right px-6 py-4 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app) => (
                    <tr
                      key={app._id}
                      onClick={() => navigate(`/applications/${app._id}`)}
                      className="border-b border-[var(--color-border-light)] hover:bg-[var(--color-surface-secondary)] cursor-pointer transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center text-primary font-bold text-sm">
                            {app.company?.charAt(0)?.toUpperCase()}
                          </div>
                          <span className="font-medium text-[var(--color-text)]">{app.company}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-[var(--color-text-secondary)]">{app.position}</td>
                      <td className="px-6 py-4 text-[var(--color-text-muted)] text-sm">
                        {formatDate(app.dateApplied)}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`badge ${getStatusBadgeClass(app.status)}`}>
                          {app.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/applications/${app._id}`);
                            }}
                            className="p-2 rounded-lg hover:bg-primary-50 text-primary transition-colors"
                            title="View"
                          >
                            <HiOutlineEye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/applications/${app._id}/edit`);
                            }}
                            className="p-2 rounded-lg hover:bg-amber-50 text-amber-600 transition-colors"
                            title="Edit"
                          >
                            <HiOutlinePencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => handleDelete(app._id, e)}
                            className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors"
                            title="Delete"
                          >
                            <HiOutlineTrash className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-[var(--color-border-light)]">
                <p className="text-sm text-[var(--color-text-muted)]">
                  Page {page} of {totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="p-2 rounded-lg hover:bg-[var(--color-surface-tertiary)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <HiOutlineChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="p-2 rounded-lg hover:bg-[var(--color-surface-tertiary)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <HiOutlineChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Applications;
