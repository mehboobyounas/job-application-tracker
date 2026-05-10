export const getStatusBadgeClass = (status) => {
  const classes = {
    Applied: 'badge-applied',
    Screening: 'badge-screening',
    Interview: 'badge-interview',
    Offer: 'badge-offer',
    Rejected: 'badge-rejected',
  };
  return classes[status] || 'badge-applied';
};


export const THEME_PRESETS = {
  indigo: {
    label: 'Indigo',
    primary: '#4F46E5',
    primaryDark: '#4338CA',
    primaryLight: '#6366F1',
    primary50: '#EEF2FF',
    primary100: '#E0E7FF',
    primary200: '#C7D2FE',
    secondary: '#7C3AED',
    secondaryDark: '#6D28D9',
    secondaryLight: '#8B5CF6',
  },
  emerald: {
    label: 'Emerald',
    primary: '#059669',
    primaryDark: '#047857',
    primaryLight: '#10B981',
    primary50: '#ECFDF5',
    primary100: '#D1FAE5',
    primary200: '#A7F3D0',
    secondary: '#0D9488',
    secondaryDark: '#0F766E',
    secondaryLight: '#14B8A6',
  },
  rose: {
    label: 'Rose',
    primary: '#E11D48',
    primaryDark: '#BE123C',
    primaryLight: '#F43F5E',
    primary50: '#FFF1F2',
    primary100: '#FFE4E6',
    primary200: '#FECDD3',
    secondary: '#DB2777',
    secondaryDark: '#BE185D',
    secondaryLight: '#EC4899',
  },
  amber: {
    label: 'Amber',
    primary: '#D97706',
    primaryDark: '#B45309',
    primaryLight: '#F59E0B',
    primary50: '#FFFBEB',
    primary100: '#FEF3C7',
    primary200: '#FDE68A',
    secondary: '#EA580C',
    secondaryDark: '#C2410C',
    secondaryLight: '#F97316',
  },
  ocean: {
    label: 'Ocean',
    primary: '#0284C7',
    primaryDark: '#0369A1',
    primaryLight: '#0EA5E9',
    primary50: '#F0F9FF',
    primary100: '#E0F2FE',
    primary200: '#BAE6FD',
    secondary: '#6366F1',
    secondaryDark: '#4F46E5',
    secondaryLight: '#818CF8',
  },
};


const LIGHT_COLORS = {
  '--color-surface': '#ffffff',
  '--color-surface-secondary': '#f9fafb',
  '--color-surface-tertiary': '#f3f4f6',
  '--color-text': '#1f2937',
  '--color-text-secondary': '#4b5563',
  '--color-text-muted': '#9ca3af',
  '--color-border': '#e5e7eb',
  '--color-border-light': '#f3f4f6',
};

const DARK_COLORS = {
  '--color-surface': '#1e1e2e',
  '--color-surface-secondary': '#181825',
  '--color-surface-tertiary': '#313244',
  '--color-text': '#cdd6f4',
  '--color-text-secondary': '#a6adc8',
  '--color-text-muted': '#6c7086',
  '--color-border': '#313244',
  '--color-border-light': '#27273a',
};

export const applyDarkMode = (isDark) => {
  const colors = isDark ? DARK_COLORS : LIGHT_COLORS;
  const root = document.documentElement.style;
  Object.entries(colors).forEach(([key, value]) => {
    root.setProperty(key, value);
  });
};


export const SIDEBAR_STYLES = {
  gradient: { label: 'Gradient' },
  solid: { label: 'Solid' },
  minimal: { label: 'Minimal' },
};


const hexToHSL = (hex) => {
  let r = parseInt(hex.slice(1, 3), 16) / 255;
  let g = parseInt(hex.slice(3, 5), 16) / 255;
  let b = parseInt(hex.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;

  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return [h * 360, s * 100, l * 100];
};

const hslToHex = (h, s, l) => {
  h = ((h % 360) + 360) % 360;
  s = Math.max(0, Math.min(100, s)) / 100;
  l = Math.max(0, Math.min(100, l)) / 100;

  const a = s * Math.min(l, 1 - l);
  const f = (n) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
};

export const generateShades = (hex) => {
  const [h, s, l] = hexToHSL(hex);
  return {
    primary: hex,
    primaryDark: hslToHex(h, s, Math.max(l - 10, 10)),
    primaryLight: hslToHex(h, s, Math.min(l + 10, 90)),
    primary50: hslToHex(h, Math.max(s - 30, 10), 97),
    primary100: hslToHex(h, Math.max(s - 20, 10), 93),
    primary200: hslToHex(h, Math.max(s - 10, 10), 85),
    secondary: hslToHex((h + 30) % 360, s, l),
    secondaryDark: hslToHex((h + 30) % 360, s, Math.max(l - 10, 10)),
    secondaryLight: hslToHex((h + 30) % 360, s, Math.min(l + 10, 90)),
  };
};


export const applyTheme = (presetName, customColor) => {
  let preset;
  if (presetName === 'custom' && customColor) {
    preset = generateShades(customColor);
  } else {
    preset = THEME_PRESETS[presetName];
  }
  if (!preset) return;

  const root = document.documentElement.style;
  root.setProperty('--color-primary', preset.primary);
  root.setProperty('--color-primary-dark', preset.primaryDark);
  root.setProperty('--color-primary-light', preset.primaryLight);
  root.setProperty('--color-primary-50', preset.primary50);
  root.setProperty('--color-primary-100', preset.primary100);
  root.setProperty('--color-primary-200', preset.primary200);
  root.setProperty('--color-secondary', preset.secondary);
  root.setProperty('--color-secondary-dark', preset.secondaryDark);
  root.setProperty('--color-secondary-light', preset.secondaryLight);
};

export const getThemeColor = (varName) => {
  return getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
};
export const themeColors = {
  get primary() { return getThemeColor('--color-primary'); },
  get primaryDark() { return getThemeColor('--color-primary-dark'); },
  get primaryLight() { return getThemeColor('--color-primary-light'); },
  get secondary() { return getThemeColor('--color-secondary'); },
  get secondaryLight() { return getThemeColor('--color-secondary-light'); },
  get statusApplied() { return getThemeColor('--color-status-applied'); },
  get statusScreening() { return getThemeColor('--color-status-screening'); },
  get statusInterview() { return getThemeColor('--color-status-interview'); },
  get statusOffer() { return getThemeColor('--color-status-offer'); },
  get statusRejected() { return getThemeColor('--color-status-rejected'); },
};

export const getStatusColor = (status) => {
  const colors = {
    Applied: themeColors.statusApplied,
    Screening: themeColors.statusScreening,
    Interview: themeColors.statusInterview,
    Offer: themeColors.statusOffer,
    Rejected: themeColors.statusRejected,
  };
  return colors[status] || themeColors.statusApplied;
};

export const getImageUrl = (filename) => {
  if (!filename) return null;
  if (filename.startsWith('http')) return filename;
  return `/uploads/${filename}`;
};

export const formatDate = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const getMonthName = (dateStr) => {
  const [year, month] = dateStr.split('-');
  const date = new Date(year, month - 1);
  return date.toLocaleDateString('en-US', { month: 'short' });
};

export const getInitials = (name) => {
  if (!name) return 'U';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};
