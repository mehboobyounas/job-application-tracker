import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getMe, updateNotificationPrefs, updateAppearance } from '../../services/api';
import { THEME_PRESETS, SIDEBAR_STYLES, applyTheme, applyDarkMode, generateShades } from '../../utils/helpers';
import toast from 'react-hot-toast';
import {
  HiOutlineBell,
  HiOutlineMail,
  HiOutlineDeviceMobile,
  HiOutlineColorSwatch,
  HiOutlineMoon,
  HiOutlineSun,
  HiCheck,
} from 'react-icons/hi';

const Settings = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState(user?.theme || 'indigo');
  const [darkMode, setDarkMode] = useState(user?.darkMode || false);
  const [sidebarStyle, setSidebarStyle] = useState(user?.sidebarStyle || 'gradient');
  const [customColor, setCustomColor] = useState(user?.customColor || '#4F46E5');
  const [prefs, setPrefs] = useState({
    email: true,
    inApp: true,
    reminderFrequency: 'daily',
  });

  useEffect(() => {
    fetchPrefs();
  }, []);

  const fetchPrefs = async () => {
    try {
      const { data } = await getMe();
      if (data.notificationPreferences) {
        setPrefs(data.notificationPreferences);
      }
      if (data.theme) setSelectedTheme(data.theme);
      if (data.darkMode !== undefined) setDarkMode(data.darkMode);
      if (data.sidebarStyle) setSidebarStyle(data.sidebarStyle);
      if (data.customColor) setCustomColor(data.customColor);
    } catch {}
  };

  const saveAppearance = async (updates) => {
    try {
      await updateAppearance(updates);
      updateUser(updates);
    } catch (err) {
      toast.error('Failed to save appearance');
    }
  };

  const handleThemeChange = async (themeName) => {
    const prev = selectedTheme;
    setSelectedTheme(themeName);

    if (themeName === 'custom') {
      applyTheme('custom', customColor);
    } else {
      applyTheme(themeName);
    }

    try {
      await updateAppearance({ theme: themeName, customColor: themeName === 'custom' ? customColor : '' });
      updateUser({ theme: themeName, customColor: themeName === 'custom' ? customColor : '' });
      const label = themeName === 'custom' ? 'Custom' : THEME_PRESETS[themeName].label;
      toast.success(`Theme changed to ${label}`);
    } catch (err) {
      setSelectedTheme(prev);
      applyTheme(prev, prev === 'custom' ? customColor : '');
      toast.error('Failed to save theme');
    }
  };

  const handleCustomColorChange = (hex) => {
    setCustomColor(hex);
    if (selectedTheme === 'custom') {
      applyTheme('custom', hex);
    }
  };

  const handleCustomColorSave = () => {
    if (selectedTheme !== 'custom') {
      setSelectedTheme('custom');
    }
    applyTheme('custom', customColor);
    saveAppearance({ theme: 'custom', customColor });
    toast.success('Custom theme applied');
  };

  const handleDarkModeToggle = () => {
    const newVal = !darkMode;
    setDarkMode(newVal);
    applyDarkMode(newVal);
    saveAppearance({ darkMode: newVal });
    toast.success(newVal ? 'Dark mode enabled' : 'Light mode enabled');
  };

  const handleSidebarChange = (style) => {
    setSidebarStyle(style);
    saveAppearance({ sidebarStyle: style });
    updateUser({ sidebarStyle: style });
    toast.success(`Sidebar style: ${SIDEBAR_STYLES[style].label}`);
  };

  const handlePreviewEnter = (themeName) => {
    if (themeName === 'custom') {
      applyTheme('custom', customColor);
    } else {
      applyTheme(themeName);
    }
  };

  const handlePreviewLeave = () => {
    if (selectedTheme === 'custom') {
      applyTheme('custom', customColor);
    } else {
      applyTheme(selectedTheme);
    }
  };

  const handleSave = async () => {
    if (!prefs.email && !prefs.inApp) {
      toast.error('Please select at least one notification type.');
      return;
    }

    setLoading(true);
    try {
      await updateNotificationPrefs(prefs);
      toast.success('Settings saved successfully');
    } catch (err) {
      toast.error('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-[var(--color-text)]">Settings</h1>

      {/* Appearance Section */}
      <div className="bg-[var(--color-surface)] rounded-2xl p-4 sm:p-6 md:p-8 border border-[var(--color-border-light)] card-shadow">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center text-primary">
            <HiOutlineColorSwatch className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[var(--color-text)]">Appearance</h2>
            <p className="text-sm text-[var(--color-text-muted)]">Customize your app look and feel</p>
          </div>
        </div>

        {/* Dark Mode Toggle */}
        <div className="flex items-center justify-between p-4 rounded-xl bg-[var(--color-surface-secondary)] mb-6">
          <div className="flex items-center gap-3">
            {darkMode ? (
              <HiOutlineMoon className="w-5 h-5 text-[var(--color-text-muted)]" />
            ) : (
              <HiOutlineSun className="w-5 h-5 text-[var(--color-text-muted)]" />
            )}
            <div>
              <p className="font-medium text-[var(--color-text-secondary)]">Dark Mode</p>
              <p className="text-sm text-[var(--color-text-muted)]">
                {darkMode ? 'Dark theme is active' : 'Switch to dark theme'}
              </p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={darkMode}
              onChange={handleDarkModeToggle}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-[var(--color-surface-tertiary)] peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-[var(--color-border)] after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary" />
          </label>
        </div>

        {/* Theme Presets */}
        <div className="mb-6">
          <p className="text-sm font-medium text-[var(--color-text-secondary)] mb-3">Color Theme</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {Object.entries(THEME_PRESETS).map(([key, preset]) => {
              const isActive = selectedTheme === key;
              return (
                <button
                  key={key}
                  onClick={() => handleThemeChange(key)}
                  onMouseEnter={() => handlePreviewEnter(key)}
                  onMouseLeave={handlePreviewLeave}
                  className={`relative p-3 rounded-xl border-2 transition-all duration-200 hover:scale-105 ${
                    isActive
                      ? 'border-[var(--color-text)] shadow-lg'
                      : 'border-[var(--color-border)] hover:border-[var(--color-text-muted)]'
                  }`}
                >
                  {isActive && (
                    <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[var(--color-text)] flex items-center justify-center">
                      <HiCheck className="w-2.5 h-2.5 text-[var(--color-surface)]" />
                    </div>
                  )}
                  <div className="flex justify-center gap-1 mb-2">
                    <div
                      className="w-6 h-6 rounded-full shadow-sm"
                      style={{ backgroundColor: preset.primary }}
                    />
                    <div
                      className="w-6 h-6 rounded-full shadow-sm"
                      style={{ backgroundColor: preset.secondary }}
                    />
                  </div>
                  <p className="text-xs font-medium text-[var(--color-text-secondary)] text-center">{preset.label}</p>
                </button>
              );
            })}

            {/* Custom option */}
            <button
              onClick={() => handleThemeChange('custom')}
              onMouseEnter={() => handlePreviewEnter('custom')}
              onMouseLeave={handlePreviewLeave}
              className={`relative p-3 rounded-xl border-2 transition-all duration-200 hover:scale-105 ${
                selectedTheme === 'custom'
                  ? 'border-[var(--color-text)] shadow-lg'
                  : 'border-[var(--color-border)] hover:border-[var(--color-text-muted)]'
              }`}
            >
              {selectedTheme === 'custom' && (
                <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[var(--color-text)] flex items-center justify-center">
                  <HiCheck className="w-2.5 h-2.5 text-[var(--color-surface)]" />
                </div>
              )}
              <div className="flex justify-center mb-2">
                <div
                  className="w-6 h-6 rounded-full shadow-sm border-2 border-dashed border-[var(--color-text-muted)]"
                  style={{ backgroundColor: customColor }}
                />
              </div>
              <p className="text-xs font-medium text-[var(--color-text-secondary)] text-center">Custom</p>
            </button>
          </div>
        </div>

        {/* Custom Color Picker (visible when custom is selected) */}
        {selectedTheme === 'custom' && (
          <div className="p-4 rounded-xl bg-[var(--color-surface-secondary)] mb-6">
            <p className="text-sm font-medium text-[var(--color-text-secondary)] mb-3">Pick Your Color</p>
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <input
                type="color"
                value={customColor}
                onChange={(e) => handleCustomColorChange(e.target.value)}
                className="w-12 h-12 rounded-lg cursor-pointer border-2 border-[var(--color-border)] bg-transparent"
              />
              <div className="flex-1 min-w-[120px]">
                <input
                  type="text"
                  value={customColor}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (/^#[0-9A-Fa-f]{0,6}$/.test(val)) {
                      setCustomColor(val);
                      if (val.length === 7) {
                        applyTheme('custom', val);
                      }
                    }
                  }}
                  className="input-field font-mono text-sm"
                  placeholder="#4F46E5"
                />
              </div>
              <button onClick={handleCustomColorSave} className="btn-primary text-sm">
                Apply
              </button>
            </div>
            {/* Preview shades */}
            <div className="flex gap-1.5 mt-3">
              {(() => {
                const shades = generateShades(customColor);
                return [shades.primaryDark, shades.primary, shades.primaryLight, shades.primary100, shades.primary50, shades.secondary, shades.secondaryLight].map((c, i) => (
                  <div key={i} className="w-8 h-8 rounded-lg" style={{ backgroundColor: c }} />
                ));
              })()}
            </div>
          </div>
        )}

        {/* Sidebar Style */}
        <div>
          <p className="text-sm font-medium text-[var(--color-text-secondary)] mb-3">Sidebar Style</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {Object.entries(SIDEBAR_STYLES).map(([key, style]) => {
              const isActive = sidebarStyle === key;
              return (
                <button
                  key={key}
                  onClick={() => handleSidebarChange(key)}
                  className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                    isActive
                      ? 'border-[var(--color-text)] shadow-lg'
                      : 'border-[var(--color-border)] hover:border-[var(--color-text-muted)]'
                  }`}
                >
                  {/* Mini sidebar preview */}
                  <div className="flex justify-center mb-2">
                    <div className="w-8 h-14 rounded-md overflow-hidden border border-[var(--color-border)]">
                      {key === 'gradient' && (
                        <div className="w-full h-full gradient-bg-2" />
                      )}
                      {key === 'solid' && (
                        <div className="w-full h-full bg-primary" />
                      )}
                      {key === 'minimal' && (
                        <div className="w-full h-full bg-[var(--color-surface)] flex flex-col items-center justify-center gap-0.5">
                          <div className="w-4 h-0.5 rounded bg-primary" />
                          <div className="w-4 h-0.5 rounded bg-[var(--color-border)]" />
                          <div className="w-4 h-0.5 rounded bg-[var(--color-border)]" />
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="text-xs font-medium text-[var(--color-text-secondary)] text-center">{style.label}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Notification Settings */}
      <div className="bg-[var(--color-surface)] rounded-2xl p-4 sm:p-6 md:p-8 border border-[var(--color-border-light)] card-shadow">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center text-primary">
            <HiOutlineBell className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[var(--color-text)]">Notification Preferences</h2>
            <p className="text-sm text-[var(--color-text-muted)]">Choose how you want to receive notifications</p>
          </div>
        </div>

        <div className="space-y-5">
          {/* Email Notifications */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-[var(--color-surface-secondary)]">
            <div className="flex items-center gap-3">
              <HiOutlineMail className="w-5 h-5 text-[var(--color-text-muted)]" />
              <div>
                <p className="font-medium text-[var(--color-text-secondary)]">Email Notifications</p>
                <p className="text-sm text-[var(--color-text-muted)]">Receive notifications via email</p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={prefs.email}
                onChange={(e) => setPrefs({ ...prefs, email: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-[var(--color-surface-tertiary)] peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-[var(--color-border)] after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary" />
            </label>
          </div>

          {/* In-App Notifications */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-[var(--color-surface-secondary)]">
            <div className="flex items-center gap-3">
              <HiOutlineDeviceMobile className="w-5 h-5 text-[var(--color-text-muted)]" />
              <div>
                <p className="font-medium text-[var(--color-text-secondary)]">In-App Notifications</p>
                <p className="text-sm text-[var(--color-text-muted)]">Show notifications inside the app</p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={prefs.inApp}
                onChange={(e) => setPrefs({ ...prefs, inApp: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-[var(--color-surface-tertiary)] peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-[var(--color-border)] after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary" />
            </label>
          </div>

          {/* Reminder Frequency */}
          <div className="p-4 rounded-xl bg-[var(--color-surface-secondary)]">
            <div className="flex items-center gap-3 mb-3">
              <HiOutlineBell className="w-5 h-5 text-[var(--color-text-muted)]" />
              <div>
                <p className="font-medium text-[var(--color-text-secondary)]">Reminder Frequency</p>
                <p className="text-sm text-[var(--color-text-muted)]">How often should we send reminder summaries?</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 ml-0 sm:ml-8">
              {['daily', 'weekly', 'none'].map((freq) => (
                <button
                  key={freq}
                  onClick={() => setPrefs({ ...prefs, reminderFrequency: freq })}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    prefs.reminderFrequency === freq
                      ? 'gradient-bg-2 text-white shadow-md'
                      : 'bg-[var(--color-surface)] text-[var(--color-text-secondary)] border border-[var(--color-border)] hover:bg-[var(--color-surface-tertiary)]'
                  }`}
                >
                  {freq.charAt(0).toUpperCase() + freq.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8">
          <button onClick={handleSave} disabled={loading} className="btn-primary disabled:opacity-60">
            {loading ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
