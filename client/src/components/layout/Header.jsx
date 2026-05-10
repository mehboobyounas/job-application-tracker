import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getNotifications, markNotificationRead } from '../../services/api';
import { HiOutlineBell, HiOutlineMenuAlt2 } from 'react-icons/hi';
import { formatDate, getImageUrl } from '../../utils/helpers';

const Header = ({ title, onMenuToggle }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (user?.role !== 'admin') {
      fetchNotifications();
    }
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Re-fetch when notifications are updated from another page
  useEffect(() => {
    const handleUpdate = () => fetchNotifications();
    window.addEventListener('notifications-updated', handleUpdate);
    return () => window.removeEventListener('notifications-updated', handleUpdate);
  }, []);

  const fetchNotifications = async () => {
    try {
      const { data } = await getNotifications();
      setNotifications(data.notifications.slice(0, 5));
      setUnreadCount(data.unreadCount);
    } catch {}
  };

  const handleNotificationClick = async (notif) => {
    if (!notif.isRead) {
      await markNotificationRead(notif._id);
      setUnreadCount((prev) => Math.max(0, prev - 1));
      setNotifications((prev) =>
        prev.map((n) => (n._id === notif._id ? { ...n, isRead: true } : n))
      );
    }
    if (notif.link) {
      navigate(notif.link);
    }
    setShowDropdown(false);
  };

  return (
    <header className="h-16 bg-[var(--color-surface)] border-b border-[var(--color-border)] flex items-center justify-between px-4 sm:px-6 md:px-8 sticky top-0 z-30">
      <div className="flex items-center gap-3">
        {/* Mobile hamburger */}
        <button
          onClick={onMenuToggle}
          className="md:hidden p-2 -ml-2 rounded-lg hover:bg-[var(--color-surface-tertiary)] transition-colors"
        >
          <HiOutlineMenuAlt2 className="w-6 h-6 text-[var(--color-text-secondary)]" />
        </button>
        <h2 className="text-lg sm:text-xl font-bold text-[var(--color-text)]">{title}</h2>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        {/* Notification Bell */}
        {user?.role !== 'admin' && (
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="relative p-2 rounded-lg hover:bg-[var(--color-surface-tertiary)] transition-colors"
            >
              <HiOutlineBell className="w-6 h-6 text-[var(--color-text-secondary)]" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 rounded-full text-white text-xs flex items-center justify-center font-semibold">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {/* Dropdown */}
            {showDropdown && (
              <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-80 max-w-80 bg-[var(--color-surface)] rounded-xl shadow-xl border border-[var(--color-border-light)] overflow-hidden">
                <div className="p-4 border-b border-[var(--color-border-light)] flex items-center justify-between">
                  <h3 className="font-semibold text-[var(--color-text)]">Notifications</h3>
                  <button
                    onClick={() => {
                      navigate('/notifications');
                      setShowDropdown(false);
                    }}
                    className="text-sm text-primary hover:text-primary-dark font-medium"
                  >
                    View All
                  </button>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="p-4 text-sm text-[var(--color-text-muted)] text-center">
                      No notifications yet
                    </p>
                  ) : (
                    notifications.map((notif) => (
                      <button
                        key={notif._id}
                        onClick={() => handleNotificationClick(notif)}
                        className={`w-full text-left p-4 border-b border-[var(--color-border-light)] hover:bg-[var(--color-surface-secondary)] transition-colors ${
                          !notif.isRead ? 'bg-primary-50/50' : ''
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          {!notif.isRead && (
                            <span className="w-2 h-2 bg-primary-light rounded-full mt-2 shrink-0" />
                          )}
                          <div className={!notif.isRead ? '' : 'ml-5'}>
                            <p className="text-sm font-medium text-[var(--color-text)]">
                              {notif.title}
                            </p>
                            <p className="text-xs text-[var(--color-text-muted)] mt-0.5 line-clamp-2">
                              {notif.message}
                            </p>
                            <p className="text-xs text-[var(--color-text-muted)] mt-1">
                              {formatDate(notif.createdAt)}
                            </p>
                          </div>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* User Avatar */}
        <div className="flex items-center gap-3">
          {user?.avatar ? (
            <img
              src={getImageUrl(user.avatar)}
              alt={user?.name}
              className="w-9 h-9 rounded-full object-cover"
            />
          ) : (
            <div className="w-9 h-9 rounded-full gradient-bg-2 flex items-center justify-center text-white text-sm font-semibold">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
