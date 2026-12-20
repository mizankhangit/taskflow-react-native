import { useColorScheme } from 'react-native';

import {
  LIGHT_COLORS,
  DARK_COLORS,
} from '@/constants/theme';

import {
  usePreferencesStore,
} from '@/features/settings/stores/preferences.store';

export function useAppTheme() {
  const mode = usePreferencesStore(
    state => state.theme
  );

  const systemTheme = useColorScheme();

  const resolvedTheme =
    mode === 'system'
      ? systemTheme === 'dark'
        ? 'dark'
        : 'light'
      : mode;

  const isDark = resolvedTheme === 'dark';

  return {
    mode,
    resolvedTheme,
    isDark,
    colors: isDark
      ? DARK_COLORS
      : LIGHT_COLORS,
  };
}