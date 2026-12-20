
import { useEffect, useMemo } from 'react';

import {
  Stack,
  ThemeProvider,
  DarkTheme,
  DefaultTheme,
} from 'expo-router';

import { StatusBar } from 'expo-status-bar';
import {
  useNotificationRuntime,
} from '@/features/notifications/hooks/useNotificationRuntime';

import {
  configureNotificationHandler,
} from '@/features/notifications/services/notification.service';
import {
  useTodoStore,
} from '@/features/todos/stores/todo.store';

import {
  initializePreferences,
} from '@/features/settings/stores/preferences.store';

import {
  useAppTheme,
} from '@/hooks/useAppTheme';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

configureNotificationHandler();

export default function RootLayout() {
    useNotificationRuntime();

  const { colors, isDark } = useAppTheme();

  useEffect(() => {
  void useTodoStore.getState().initialize();

  void initializePreferences();
}, []);
 

  const navigationTheme = useMemo(() => {
    const baseTheme = isDark
      ? DarkTheme
      : DefaultTheme;

    return {
      ...baseTheme,
      colors: {
        ...baseTheme.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.surface,
        text: colors.text,
        border: colors.border,
        notification: colors.danger,
      },
    };
  }, [colors, isDark]);

  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar
        style={isDark ? 'light' : 'dark'}
      />

      <Stack
        screenOptions={{
          headerTintColor: colors.primary,

          headerStyle: {
            backgroundColor: colors.surface,
          },

          headerShadowVisible: false,

          contentStyle: {
            backgroundColor: colors.background,
          },
        }}
      >
        <Stack.Screen
          name="(tabs)"
          options={{
            headerShown: false,
          }}
        />

        <Stack.Screen
          name="tasks/[id]"
          options={{
            title: 'Task Details',
          }}
        />

        <Stack.Screen
          name="about"
          options={{
            title: 'About TaskFlow',
          }}
        />

        <Stack.Screen
          name="+not-found"
          options={{
            title: 'Page Not Found',
          }}
        />
      </Stack>
    </ThemeProvider>
  );
}
