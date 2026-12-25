import { ThemeMode } from '../types/models';

export interface ThemePalette {
  mode: ThemeMode;
  isDark: boolean;
  bgCanvas: string;
  bgSurface: string;
  bgSurfaceAlt: string;
  bgElevated: string;
  borderSubtle: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textOnAccent: string;
  volt: string;
  voltSoft: string;
  voltText: string;
  cyan: string;
  cyanSoft: string;
  coral: string;
  coralSoft: string;
  emerald: string;
  emeraldSoft: string;
  amber: string;
  amberSoft: string;
  violet: string;
  violetSoft: string;
  heatmapLevels: [string, string, string, string, string];
  primaryCtaBg: string;
  primaryCtaText: string;
}

export const DARK_PALETTE: ThemePalette = {
  mode: 'dark',
  isDark: true,
  bgCanvas: '#090B0E',
  bgSurface: '#12161D',
  bgSurfaceAlt: '#1A202B',
  bgElevated: '#212936',
  borderSubtle: '#242C3A',
  borderStrong: '#364154',
  textPrimary: '#F4F7FA',
  textSecondary: '#94A3B8',
  textMuted: '#5B687C',
  textOnAccent: '#090B0E',
  volt: '#D4FF00',
  voltSoft: '#222B09',
  voltText: '#D4FF00',
  cyan: '#22D3EE',
  cyanSoft: '#0E242B',
  coral: '#FF5A36',
  coralSoft: '#291512',
  emerald: '#10B981',
  emeraldSoft: '#0B241D',
  amber: '#F59E0B',
  amberSoft: '#2A1F09',
  violet: '#A78BFA',
  violetSoft: '#221738',
  heatmapLevels: ['#181E29', '#253314', '#4A6B12', '#8BBF0C', '#D4FF00'],
  primaryCtaBg: '#D4FF00',
  primaryCtaText: '#090B0E',
};

export const LIGHT_PALETTE: ThemePalette = {
  mode: 'light',
  isDark: false,
  bgCanvas: '#F4F6F9',
  bgSurface: '#FFFFFF',
  bgSurfaceAlt: '#E9EEF5',
  bgElevated: '#DFE6F0',
  borderSubtle: '#D5DDE8',
  borderStrong: '#B5C2D4',
  textPrimary: '#0B0F17',
  textSecondary: '#4B5565',
  textMuted: '#7B8798',
  textOnAccent: '#090B0E',
  volt: '#65A30D',
  voltSoft: '#ECFCCB',
  voltText: '#3F6212',
  cyan: '#0891B2',
  cyanSoft: '#ECFEFF',
  coral: '#EA3815',
  coralSoft: '#FFF1EE',
  emerald: '#059669',
  emeraldSoft: '#ECFDF5',
  amber: '#D97706',
  amberSoft: '#FFFBEB',
  violet: '#7C3AED',
  violetSoft: '#F5F3FF',
  heatmapLevels: ['#E2E8F0', '#D9F99D', '#A3E635', '#65A30D', '#3F6212'],
  primaryCtaBg: '#0B0F17',
  primaryCtaText: '#D4FF00',
};

export const FONTS = {
  displayBold: 'BarlowCondensed_700Bold',
  displayExtraBold: 'BarlowCondensed_800ExtraBold',
  sansRegular: 'Inter_400Regular',
  sansMedium: 'Inter_500Medium',
  sansSemiBold: 'Inter_600SemiBold',
  sansBold: 'Inter_700Bold',
  monoMedium: 'JetBrainsMono_500Medium',
  monoBold: 'JetBrainsMono_700Bold',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const RADII = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  full: 999,
} as const;

export function getPalette(mode: ThemeMode): ThemePalette {
  return mode === 'light' ? LIGHT_PALETTE : DARK_PALETTE;
}

export function getAccentColors(
  palette: ThemePalette,
  key: 'emerald' | 'volt' | 'cyan' | 'amber' | 'violet' | 'coral'
): { fg: string; bg: string } {
  switch (key) {
    case 'emerald':
      return { fg: palette.emerald, bg: palette.emeraldSoft };
    case 'cyan':
      return { fg: palette.cyan, bg: palette.cyanSoft };
    case 'amber':
      return { fg: palette.amber, bg: palette.amberSoft };
    case 'violet':
      return { fg: palette.violet, bg: palette.violetSoft };
    case 'coral':
      return { fg: palette.coral, bg: palette.coralSoft };
    case 'volt':
    default:
      return { fg: palette.voltText, bg: palette.voltSoft };
  }
}
