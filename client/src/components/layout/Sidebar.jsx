import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getImageUrl } from '../../utils/helpers';
import {
  HiOutlineViewGrid,
  HiOutlineBriefcase,
  HiOutlineDocumentText,
  HiOutlineUser,
  HiOutlineBell,
  HiOutlineCog,
  HiOutlineLogout,
  HiOutlineChartBar,
  HiOutlineUsers,
  HiOutlineX,
} from 'react-icons/hi';

const Sidebar = ({ open, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const sidebarStyle = user?.sidebarStyle || 'gradient';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userLinks = [
    { to: '/dashboard', icon: HiOutlineViewGrid, label: 'Dashboard' },
    { to: '/applications', icon: HiOutlineBriefcase, label: 'Applications' },
    { to: '/documents', icon: HiOutlineDocumentText, label: 'Documents' },
    { to: '/notifications', icon: HiOutlineBell, label: 'Notifications' },
    { to: '/profile', icon: HiOutlineUser, label: 'Profile' },
    { to: '/settings', icon: HiOutlineCog, label: 'Settings' },
  ];

  const adminLinks = [
    { to: '/admin/dashboard', icon: HiOutlineViewGrid, label: 'Dashboard' },
    { to: '/admin/users', icon: HiOutlineUsers, label: 'Users' },
    { to: '/admin/reports', icon: HiOutlineChartBar, label: 'Reports' },
  ];

  const links = user?.role === 'admin' ? adminLinks : userLinks;

  const isMinimal = sidebarStyle === 'minimal';

  const sidebarBg = isMinimal
    ? 'bg-[var(--color-surface)] border-r border-[var(--color-border)]'
    : sidebarStyle === 'solid'
      ? 'bg-primary'
      : 'gradient-bg-2';

  const textColor = isMinimal ? 'text-[var(--color-text)]' : 'text-white';
  const textMuted = isMinimal ? 'text-[var(--color-text-muted)]' : 'text-white/60';
  const textSecondary = isMinimal ? 'text-[var(--color-text-secondary)]' : 'text-white/70';
  const borderColor = isMinimal ? 'border-[var(--color-border)]' : 'border-white/10';
  const logoBg = isMinimal ? 'bg-primary-100 text-primary' : 'bg-white/20';
  const avatarBg = isMinimal ? 'bg-primary-100 text-primary' : 'bg-white/20';

  const handleNavClick = () => {
    if (window.innerWidth < 768) {
      onClose();
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed left-0 top-0 h-screen w-64 ${sidebarBg} ${textColor} flex flex-col z-50 ${isMinimal ? 'sidebar-minimal' : ''} transition-transform duration-300 ${
          open ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0`}
      >
        {/* Logo */}
        <div className={`p-6 border-b ${borderColor} flex items-center justify-between`}>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl ${logoBg} flex items-center justify-center`}>
              <HiOutlineBriefcase className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">JobTracker</h1>
              <p className={`text-xs ${textMuted}`}>
                {user?.role === 'admin' ? 'Admin Panel' : 'Application Manager'}
              </p>
            </div>
          </div>
          {/* Mobile close button */}
          <button
            onClick={onClose}
            className={`md:hidden p-1.5 rounded-lg ${isMinimal ? 'hover:bg-[var(--color-surface-tertiary)]' : 'hover:bg-white/10'} transition-colors`}
          >
            <HiOutlineX className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={handleNavClick}
              className={({ isActive }) =>
                `sidebar-link flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium ${
                  isActive
                    ? isMinimal
                      ? 'bg-primary-50 text-primary border-l-3 border-primary'
                      : 'bg-white/15 border-l-3 border-white'
                    : `${textSecondary} hover:${textColor}`
                }`
              }
            >
              <link.icon className="w-5 h-5" />
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* User Info & Logout */}
        <div className={`p-4 border-t ${borderColor}`}>
          <div className="flex items-center gap-3 mb-4 px-2">
            {user?.avatar ? (
              <img
                src={getImageUrl(user.avatar)}
                alt={user?.name}
                className="w-9 h-9 rounded-full object-cover"
              />
            ) : (
              <div className={`w-9 h-9 rounded-full ${avatarBg} flex items-center justify-center text-sm font-semibold`}>
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <p className={`text-xs ${isMinimal ? 'text-[var(--color-text-muted)]' : 'text-white/50'} truncate`}>{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium ${textSecondary} hover:${textColor} ${isMinimal ? 'hover:bg-[var(--color-surface-tertiary)]' : 'hover:bg-white/10'} transition-all w-full`}
          >
            <HiOutlineLogout className="w-5 h-5" />
            Log Out
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
