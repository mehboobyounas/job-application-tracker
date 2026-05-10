import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
} from '../../services/api';
import { formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';
import {
  HiOutlineBell,
  HiOutlineCheck,
  HiOutlineTrash,
  HiOutlineCheckCircle,
  HiOutlineInformationCircle,
  HiOutlineClock,
  HiOutlineRefresh,
} from 'react-icons/hi';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const { data } = await getNotifications();
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch (err) {
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const notifyHeader = () => window.dispatchEvent(new Event('notifications-updated'));

  const handleMarkRead = async (id) => {
    try {
      await markNotificationRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
      notifyHeader();
    } catch (err) {
      toast.error('Failed to mark as read');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      notifyHeader();
      toast.success('All notifications marked as read');
    } catch (err) {
      toast.error('Failed to mark all as read');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      notifyHeader();
      toast.success('Notification deleted');
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  const getTypeIcon = (type) => {
    const icons = {
      reminder: <HiOutlineClock className="w-5 h-5 text-amber-500" />,
      'status-update': <HiOutlineRefresh className="w-5 h-5 text-purple-500" />,
      system: <HiOutlineInformationCircle className="w-5 h-5 text-blue-500" />,
      info: <HiOutlineInformationCircle className="w-5 h-5 text-primary-light" />,
    };
    return icons[type] || icons.info;
  };

  const getTypeBg = (type) => {
    const bgs = {
      reminder: 'bg-amber-100',
      'status-update': 'bg-purple-100',
      system: 'bg-blue-100',
      info: 'bg-primary-100',
    };
    return bgs[type] || bgs.info;
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text)]">Notifications</h1>
          <p className="text-[var(--color-text-muted)] mt-1">
            {unreadCount > 0 ? `${unreadCount} unread notifications` : 'All caught up!'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button onClick={handleMarkAllRead} className="btn-secondary flex items-center gap-2 text-sm">
            <HiOutlineCheckCircle className="w-4 h-4" />
            Mark All as Read
          </button>
        )}
      </div>

      {/* Notifications List */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-primary-200 border-t-primary rounded-full animate-spin" />
        </div>
      ) : notifications.length === 0 ? (
        <div className="bg-[var(--color-surface)] rounded-2xl p-16 border border-[var(--color-border-light)] card-shadow text-center">
          <HiOutlineBell className="w-16 h-16 text-[var(--color-text-muted)] mx-auto mb-4" />
          <p className="text-lg font-medium text-[var(--color-text-muted)]">No notifications yet</p>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">
            You'll see notifications here when there's activity
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => (
            <div
              key={notif._id}
              className={`bg-[var(--color-surface)] rounded-xl p-5 border card-shadow transition-all hover:shadow-md ${
                !notif.isRead ? 'border-primary-200 bg-primary-50/30' : 'border-[var(--color-border-light)]'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-xl ${getTypeBg(notif.type)} flex items-center justify-center shrink-0`}>
                  {getTypeIcon(notif.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-[var(--color-text)]">{notif.title}</p>
                      <p className="text-sm text-[var(--color-text-muted)] mt-1">{notif.message}</p>
                    </div>
                    <div className="flex items-center gap-1 ml-4 shrink-0">
                      {!notif.isRead && (
                        <button
                          onClick={() => handleMarkRead(notif._id)}
                          className="p-1.5 rounded-lg hover:bg-green-50 text-green-600 transition-colors"
                          title="Mark as read"
                        >
                          <HiOutlineCheck className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(notif._id)}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-red-400 transition-colors"
                        title="Delete"
                      >
                        <HiOutlineTrash className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 mt-2">
                    <p className="text-xs text-[var(--color-text-muted)]">{formatDate(notif.createdAt)}</p>
                    {notif.link && (
                      <button
                        onClick={() => navigate(notif.link)}
                        className="text-xs text-primary hover:underline font-medium"
                      >
                        View Details
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;
