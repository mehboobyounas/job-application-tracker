import { useState, useEffect } from 'react';
import { getAdminUsers } from '../../services/api';
import { formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';
import {
  HiOutlineSearch,
  HiOutlineUsers,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
} from 'react-icons/hi';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetchUsers();
  }, [search, page]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const { data } = await getAdminUsers({ search, page, limit: 10 });
      setUsers(data.users);
      setTotalPages(data.totalPages);
      setTotal(data.total);
    } catch (err) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--color-text)]">Registered Users</h1>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">{total} total users</p>
        </div>
      </div>

      {/* Search */}
      <div className="bg-[var(--color-surface)] rounded-2xl p-4 sm:p-6 border border-[var(--color-border-light)] card-shadow">
        <div className="relative max-w-md">
          <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-muted)]" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="input-field pl-10"
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-border-light)] card-shadow overflow-hidden max-w-full">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-10 h-10 border-4 border-primary-200 border-t-primary rounded-full animate-spin" />
          </div>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-[var(--color-text-muted)]">
            <HiOutlineUsers className="w-16 h-16 text-[var(--color-text-muted)] mb-4" />
            <p className="text-lg font-medium text-[var(--color-text-muted)]">No users found</p>
          </div>
        ) : (
          <>
            {/* Mobile: Card layout */}
            <div className="md:hidden divide-y divide-[var(--color-border-light)]">
              {users.map((user) => (
                <div key={user._id} className="p-4 overflow-hidden">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full gradient-bg-3 flex items-center justify-center text-white font-semibold text-sm shrink-0">
                      {user.name?.charAt(0)?.toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-[var(--color-text)] truncate">{user.name}</p>
                      <p className="text-sm text-[var(--color-text-muted)] truncate">{user.email}</p>
                    </div>
                    <span className="badge bg-primary-100 text-primary-dark shrink-0 text-xs">
                      {user.applicationCount} apps
                    </span>
                  </div>
                  <div className="flex items-center gap-4 mt-2 pl-[52px] text-xs text-[var(--color-text-muted)]">
                    {user.phone && <span className="truncate">{user.phone}</span>}
                    <span className="whitespace-nowrap">Joined {formatDate(user.createdAt)}</span>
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
                      User
                    </th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                      Email
                    </th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider hidden lg:table-cell">
                      Phone
                    </th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                      Applications
                    </th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                      Joined
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user._id} className="border-b border-[var(--color-border-light)] hover:bg-[var(--color-surface-secondary)] transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full gradient-bg-3 flex items-center justify-center text-white font-semibold text-sm">
                            {user.name?.charAt(0)?.toUpperCase()}
                          </div>
                          <span className="font-medium text-[var(--color-text)]">{user.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-[var(--color-text-secondary)] text-sm">{user.email}</td>
                      <td className="px-6 py-4 text-[var(--color-text-muted)] text-sm hidden lg:table-cell">{user.phone || '-'}</td>
                      <td className="px-6 py-4">
                        <span className="badge bg-primary-100 text-primary-dark">
                          {user.applicationCount} apps
                        </span>
                      </td>
                      <td className="px-6 py-4 text-[var(--color-text-muted)] text-sm">
                        {formatDate(user.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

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

export default AdminUsers;
