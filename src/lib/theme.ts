export interface ThemeColors {
  background: string;
  backgroundSecondary: string;
  foreground: string;
  foregroundSecondary: string;
  accent: string;
  accentHover: string;
  selection: string;
  border: string;
  priority: {
    emergency: string;
    alert: string;
    critical: string;
    error: string;
    warning: string;
    notice: string;
    info: string;
    debug: string;
  };
  priorityBg: {
    emergency: string;
    alert: string;
    critical: string;
    error: string;
    warning: string;
    notice: string;
    info: string;
    debug: string;
  };
}

export interface ThemeTypography {
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  monospace: boolean;
}

export interface Theme {
  id: string;
  name: string;
  isDark: boolean;
  isBuiltIn: boolean;
  colors: ThemeColors;
  typography: ThemeTypography;
}

export const DEFAULT_TYPOGRAPHY: ThemeTypography = {
  fontFamily: 'system-ui, -apple-system, sans-serif',
  fontSize: 14,
  lineHeight: 1.5,
  monospace: false,
};

export const MONOSPACE_TYPOGRAPHY: ThemeTypography = {
  fontFamily: '"JetBrains Mono", "Fira Code", "Consolas", monospace',
  fontSize: 13,
  lineHeight: 1.4,
  monospace: true,
};

export const LIGHT_THEME: Theme = {
  id: 'light',
  name: 'Light',
  isDark: false,
  isBuiltIn: true,
  colors: {
    background: '#ffffff',
    backgroundSecondary: '#f9fafb',
    foreground: '#111827',
    foregroundSecondary: '#6b7280',
    accent: '#1d4ed8',
    accentHover: '#1e40af',
    selection: '#dbeafe',
    border: '#e5e7eb',
    priority: {
      emergency: '#be123c',
      alert: '#c2410c',
      critical: '#b91c1c',
      error: '#dc2626',
      warning: '#b45309',
      notice: '#0f766e',
      info: '#475569',
      debug: '#6b7280',
    },
    priorityBg: {
      emergency: '#ffe4e6',
      alert: '#ffedd5',
      critical: '#fee2e2',
      error: '#fee2e2',
      warning: '#fef3c7',
      notice: '#ccfbf1',
      info: '#f1f5f9',
      debug: '#f3f4f6',
    },
  },
  typography: DEFAULT_TYPOGRAPHY,
};

export const DARK_THEME: Theme = {
  id: 'dark',
  name: 'Dark',
  isDark: true,
  isBuiltIn: true,
  colors: {
    background: '#030712',
    backgroundSecondary: '#111827',
    foreground: '#f9fafb',
    foregroundSecondary: '#9ca3af',
    accent: '#3b82f6',
    accentHover: '#60a5fa',
    selection: '#1e3a5f',
    border: '#374151',
    priority: {
      emergency: '#fb7185',
      alert: '#fb923c',
      critical: '#f87171',
      error: '#f87171',
      warning: '#fbbf24',
      notice: '#2dd4bf',
      info: '#cbd5e1',
      debug: '#9ca3af',
    },
    priorityBg: {
      emergency: 'rgba(251, 113, 133, 0.16)',
      alert: 'rgba(251, 146, 60, 0.16)',
      critical: 'rgba(248, 113, 113, 0.16)',
      error: 'rgba(248, 113, 113, 0.16)',
      warning: 'rgba(251, 191, 36, 0.16)',
      notice: 'rgba(45, 212, 191, 0.16)',
      info: 'rgba(203, 213, 225, 0.16)',
      debug: 'rgba(156, 163, 175, 0.16)',
    },
  },
  typography: DEFAULT_TYPOGRAPHY,
};

export const HIGH_CONTRAST_THEME: Theme = {
  id: 'high-contrast',
  name: 'High Contrast',
  isDark: true,
  isBuiltIn: true,
  colors: {
    background: '#000000',
    backgroundSecondary: '#0a0a0a',
    foreground: '#ffffff',
    foregroundSecondary: '#d4d4d4',
    accent: '#00ff00',
    accentHover: '#33ff33',
    selection: '#004400',
    border: '#404040',
    priority: {
      emergency: '#ff3366',
      alert: '#ff8800',
      critical: '#ff4444',
      error: '#ff5555',
      warning: '#ffcc00',
      notice: '#00ffcc',
      info: '#ffffff',
      debug: '#999999',
    },
    priorityBg: {
      emergency: 'rgba(255, 51, 102, 0.16)',
      alert: 'rgba(255, 136, 0, 0.16)',
      critical: 'rgba(255, 68, 68, 0.16)',
      error: 'rgba(255, 85, 85, 0.16)',
      warning: 'rgba(255, 204, 0, 0.16)',
      notice: 'rgba(0, 255, 204, 0.16)',
      info: 'rgba(255, 255, 255, 0.16)',
      debug: 'rgba(153, 153, 153, 0.16)',
    },
  },
  typography: DEFAULT_TYPOGRAPHY,
};

export const SOLARIZED_LIGHT_THEME: Theme = {
  id: 'solarized-light',
  name: 'Solarized Light',
  isDark: false,
  isBuiltIn: true,
  colors: {
    background: '#fdf6e3',
    backgroundSecondary: '#eee8d5',
    foreground: '#657b83',
    foregroundSecondary: '#93a1a1',
    accent: '#268bd2',
    accentHover: '#2aa198',
    selection: '#eee8d5',
    border: '#93a1a1',
    priority: {
      emergency: '#d33682',
      alert: '#cb4b16',
      critical: '#dc322f',
      error: '#dc322f',
      warning: '#b58900',
      notice: '#2aa198',
      info: '#586e75',
      debug: '#93a1a1',
    },
    priorityBg: {
      emergency: 'rgba(211, 54, 130, 0.16)',
      alert: 'rgba(203, 75, 22, 0.16)',
      critical: 'rgba(220, 50, 47, 0.16)',
      error: 'rgba(220, 50, 47, 0.16)',
      warning: 'rgba(181, 137, 0, 0.16)',
      notice: 'rgba(42, 161, 152, 0.16)',
      info: 'rgba(88, 110, 117, 0.16)',
      debug: 'rgba(147, 161, 161, 0.16)',
    },
  },
  typography: DEFAULT_TYPOGRAPHY,
};

export const SOLARIZED_DARK_THEME: Theme = {
  id: 'solarized-dark',
  name: 'Solarized Dark',
  isDark: true,
  isBuiltIn: true,
  colors: {
    background: '#002b36',
    backgroundSecondary: '#073642',
    foreground: '#839496',
    foregroundSecondary: '#586e75',
    accent: '#268bd2',
    accentHover: '#2aa198',
    selection: '#073642',
    border: '#586e75',
    priority: {
      emergency: '#d33682',
      alert: '#cb4b16',
      critical: '#dc322f',
      error: '#dc322f',
      warning: '#b58900',
      notice: '#2aa198',
      info: '#93a1a1',
      debug: '#586e75',
    },
    priorityBg: {
      emergency: 'rgba(211, 54, 130, 0.16)',
      alert: 'rgba(203, 75, 22, 0.16)',
      critical: 'rgba(220, 50, 47, 0.16)',
      error: 'rgba(220, 50, 47, 0.16)',
      warning: 'rgba(181, 137, 0, 0.16)',
      notice: 'rgba(42, 161, 152, 0.16)',
      info: 'rgba(147, 161, 161, 0.16)',
      debug: 'rgba(88, 110, 117, 0.16)',
    },
  },
  typography: DEFAULT_TYPOGRAPHY,
};

export const NORD_THEME: Theme = {
  id: 'nord',
  name: 'Nord',
  isDark: true,
  isBuiltIn: true,
  colors: {
    background: '#2e3440',
    backgroundSecondary: '#3b4252',
    foreground: '#eceff4',
    foregroundSecondary: '#d8dee9',
    accent: '#88c0d0',
    accentHover: '#8fbcbb',
    selection: '#434c5e',
    border: '#4c566a',
    priority: {
      emergency: '#b48ead',
      alert: '#d08770',
      critical: '#bf616a',
      error: '#bf616a',
      warning: '#ebcb8b',
      notice: '#88c0d0',
      info: '#d8dee9',
      debug: '#4c566a',
    },
    priorityBg: {
      emergency: 'rgba(180, 142, 173, 0.16)',
      alert: 'rgba(208, 135, 112, 0.16)',
      critical: 'rgba(191, 97, 106, 0.16)',
      error: 'rgba(191, 97, 106, 0.16)',
      warning: 'rgba(235, 203, 139, 0.16)',
      notice: 'rgba(136, 192, 208, 0.16)',
      info: 'rgba(216, 222, 233, 0.16)',
      debug: 'rgba(76, 86, 106, 0.16)',
    },
  },
  typography: DEFAULT_TYPOGRAPHY,
};

export const DRACULA_THEME: Theme = {
  id: 'dracula',
  name: 'Dracula',
  isDark: true,
  isBuiltIn: true,
  colors: {
    background: '#282a36',
    backgroundSecondary: '#44475a',
    foreground: '#f8f8f2',
    foregroundSecondary: '#6272a4',
    accent: '#bd93f9',
    accentHover: '#ff79c6',
    selection: '#44475a',
    border: '#6272a4',
    priority: {
      emergency: '#ff79c6',
      alert: '#ffb86c',
      critical: '#ff5555',
      error: '#ff5555',
      warning: '#f1fa8c',
      notice: '#8be9fd',
      info: '#f8f8f2',
      debug: '#6272a4',
    },
    priorityBg: {
      emergency: 'rgba(255, 121, 198, 0.16)',
      alert: 'rgba(255, 184, 108, 0.16)',
      critical: 'rgba(255, 85, 85, 0.16)',
      error: 'rgba(255, 85, 85, 0.16)',
      warning: 'rgba(241, 250, 140, 0.16)',
      notice: 'rgba(139, 233, 253, 0.16)',
      info: 'rgba(248, 248, 242, 0.16)',
      debug: 'rgba(98, 114, 164, 0.16)',
    },
  },
  typography: DEFAULT_TYPOGRAPHY,
};

export const MONOKAI_THEME: Theme = {
  id: 'monokai',
  name: 'Monokai',
  isDark: true,
  isBuiltIn: true,
  colors: {
    background: '#272822',
    backgroundSecondary: '#3e3d32',
    foreground: '#f8f8f2',
    foregroundSecondary: '#75715e',
    accent: '#a6e22e',
    accentHover: '#66d9ef',
    selection: '#49483e',
    border: '#75715e',
    priority: {
      emergency: '#f92672',
      alert: '#fd971f',
      critical: '#f92672',
      error: '#f92672',
      warning: '#e6db74',
      notice: '#66d9ef',
      info: '#f8f8f2',
      debug: '#75715e',
    },
    priorityBg: {
      emergency: 'rgba(249, 38, 114, 0.16)',
      alert: 'rgba(253, 151, 31, 0.16)',
      critical: 'rgba(249, 38, 114, 0.16)',
      error: 'rgba(249, 38, 114, 0.16)',
      warning: 'rgba(230, 219, 116, 0.16)',
      notice: 'rgba(102, 217, 239, 0.16)',
      info: 'rgba(248, 248, 242, 0.16)',
      debug: 'rgba(117, 113, 94, 0.16)',
    },
  },
  typography: DEFAULT_TYPOGRAPHY,
};

export const BUILT_IN_THEMES: Theme[] = [
  LIGHT_THEME,
  DARK_THEME,
  HIGH_CONTRAST_THEME,
  SOLARIZED_LIGHT_THEME,
  SOLARIZED_DARK_THEME,
  NORD_THEME,
  DRACULA_THEME,
  MONOKAI_THEME,
];

export type ThemeOverrides = Partial<Omit<Theme, 'colors' | 'typography'>> & {
  colors?: Partial<Omit<ThemeColors, 'priority' | 'priorityBg'>> & {
    priority?: Partial<ThemeColors['priority']>;
    priorityBg?: Partial<ThemeColors['priorityBg']>;
  };
  typography?: Partial<ThemeTypography>;
};

export function createCustomTheme(base: Theme, overrides: ThemeOverrides): Theme {
  return {
    ...base,
    ...overrides,
    id: overrides.id || `custom-${Date.now()}`,
    name: overrides.name || 'Custom Theme',
    isBuiltIn: false,
    colors: {
      ...base.colors,
      ...overrides.colors,
      priority: {
        ...base.colors.priority,
        ...(overrides.colors?.priority || {}),
      },
      priorityBg: {
        ...base.colors.priorityBg,
        ...(overrides.colors?.priorityBg || {}),
      },
    },
    typography: {
      ...base.typography,
      ...(overrides.typography || {}),
    },
  };
}

export function validateTheme(theme: unknown): theme is Theme {
  if (!isObject(theme)) return false;

  // Validate top-level string and boolean fields
  if (typeof theme.id !== 'string' || !theme.id) return false;
  if (typeof theme.name !== 'string' || !theme.name) return false;
  if (typeof theme.isDark !== 'boolean') return false;

  // Validate nested structures using type guards
  if (!isThemeColors(theme.colors)) return false;
  if (!isThemeTypography(theme.typography)) return false;

  return true;
}

export function exportTheme(theme: Theme): string {
  const exportable = { ...theme, isBuiltIn: false };
  return JSON.stringify(exportable, null, 2);
}

export function importTheme(json: string): Theme | null {
  try {
    const parsed = JSON.parse(json);
    if (validateTheme(parsed)) {
      return {
        ...parsed,
        id: `imported-${Date.now()}`,
        isBuiltIn: false,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export const PRIORITY_KEYS = ['emergency', 'alert', 'critical', 'error', 'warning', 'notice', 'info', 'debug'] as const;
export type PriorityKey = typeof PRIORITY_KEYS[number];

// Type guard helper for checking if a value is a non-null object
function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

// Type guard for priority colors (both priority and priorityBg have the same shape)
function isPriorityColors(value: unknown): value is ThemeColors['priority'] {
  if (!isObject(value)) return false;

  for (const key of PRIORITY_KEYS) {
    if (typeof value[key] !== 'string') return false;
  }
  return true;
}

// Type guard for ThemeColors interface
function isThemeColors(value: unknown): value is ThemeColors {
  if (!isObject(value)) return false;

  const requiredStringFields = [
    'background',
    'backgroundSecondary',
    'foreground',
    'foregroundSecondary',
    'accent',
    'accentHover',
    'selection',
    'border',
  ] as const;

  for (const field of requiredStringFields) {
    if (typeof value[field] !== 'string') return false;
  }

  if (!isPriorityColors(value.priority)) return false;
  if (!isPriorityColors(value.priorityBg)) return false;

  return true;
}

// Type guard for ThemeTypography interface
function isThemeTypography(value: unknown): value is ThemeTypography {
  if (!isObject(value)) return false;

  return (
    typeof value.fontFamily === 'string' &&
    typeof value.fontSize === 'number' &&
    typeof value.lineHeight === 'number' &&
    typeof value.monospace === 'boolean'
  );
}

export function getPriorityKey(priority: number): PriorityKey {
  const mapping: Record<number, PriorityKey> = {
    0: 'emergency',
    1: 'alert',
    2: 'critical',
    3: 'error',
    4: 'warning',
    5: 'notice',
    6: 'info',
    7: 'debug',
  };
  return mapping[priority] || 'debug';
}
