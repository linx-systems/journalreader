import { useEffect, useMemo, useState } from 'react';
import { useThemeStore } from '../stores/themeStore';
import type { ThemeColors } from './theme';

const PRIORITY_KEYS = [
  'emergency',
  'alert',
  'critical',
  'error',
  'warning',
  'notice',
  'info',
  'debug',
] as const;

export interface ChartColors {
  /** Foreground colour per journald priority, indexed 0 (emerg) to 7 (debug). */
  priority: string[];
  accent: string;
  foreground: string;
  muted: string;
  border: string;
  background: string;
  tooltip: {
    contentStyle: React.CSSProperties;
    labelStyle: React.CSSProperties;
    itemStyle: React.CSSProperties;
  };
  axisTick: { fontSize: number; fill: string };
}

export function buildChartColors(colors: ThemeColors): ChartColors {
  return {
    priority: PRIORITY_KEYS.map((key) => colors.priority[key]),
    accent: colors.accent,
    foreground: colors.foreground,
    muted: colors.foregroundSecondary,
    border: colors.border,
    background: colors.background,
    tooltip: {
      contentStyle: {
        backgroundColor: colors.background,
        border: `1px solid ${colors.border}`,
        borderRadius: 6,
        fontSize: 12,
        boxShadow: '0 4px 12px rgb(0 0 0 / 0.18)',
      },
      labelStyle: { color: colors.foreground, fontWeight: 500 },
      itemStyle: { color: colors.foreground },
    },
    axisTick: { fontSize: 11, fill: colors.foregroundSecondary },
  };
}

/** Chart colours that follow the active theme, so charts match the log list. */
export function useChartColors(): ChartColors {
  const getCurrentTheme = useThemeStore((state) => state.getCurrentTheme);
  const currentThemeId = useThemeStore((state) => state.currentThemeId);
  const followSystem = useThemeStore((state) => state.followSystem);
  const customThemes = useThemeStore((state) => state.customThemes);
  const [systemDark, setSystemDark] = useState(() => prefersDark());

  useEffect(() => {
    if (!followSystem || typeof window === 'undefined' || !window.matchMedia) return;
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, [followSystem]);

  return useMemo(
    () => buildChartColors(getCurrentTheme().colors),
    // systemDark is listed so a system theme switch recomputes the colours.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [getCurrentTheme, currentThemeId, followSystem, customThemes, systemDark]
  );
}

function prefersDark(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia
    && window.matchMedia('(prefers-color-scheme: dark)').matches;
}
