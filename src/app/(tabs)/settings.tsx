
import { useMemo } from 'react';

import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  Alert,
} from 'react-native';

import { SafeAreaView } from
  'react-native-safe-area-context';

import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useShallow } from
  'zustand/react/shallow';

import { useTodoStore } from
  '@/features/todos/stores/todo.store';

import TodoSaveStatus from
  '@/features/todos/components/TodoSaveStatus';

import TodoReady from
  '@/features/todos/components/TodoReady';

import {
  SPACING,
  RADIUS,
  type ThemeColors,
} from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

import OptionChips from '@/components/ui/OptionChips';
import Button from '@/components/ui/Button';

import {
  usePreferencesStore,
  usePreferencesBoot,
  initializePreferences,
  type ThemeMode,
} from '@/features/settings/stores/preferences.store';
import { scheduleTestNotification } from '@/features/notifications/services/notification.service';

interface SettingItemProps {
  title: string;
  description?: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
}

function SettingItem({
  title,
  description,
  icon,
  onPress,
}: SettingItemProps) {
  const { colors: COLORS } = useAppTheme();

  const styles = useMemo(
    () => createStyles(COLORS),
    [COLORS]
  );

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.settingItem,
        pressed && { opacity: 0.6 },
      ]}
    >
      <View style={styles.iconWrapper}>
        <Ionicons
          name={icon}
          size={24}
          color={COLORS.primary}
        />
      </View>

      <View style={styles.settingText}>
        <Text style={styles.settingTitle}>
          {title}
        </Text>

        {description && (
          <Text style={styles.description}>
            {description}
          </Text>
        )}
      </View>

      <Ionicons
        name="chevron-forward"
        size={20}
        color={COLORS.textMuted}
      />
    </Pressable>
  );
}

export default function SettingsScreen() {
  const { colors: COLORS } = useAppTheme();
  const styles = useMemo(
    () => createStyles(COLORS),
    [COLORS]
  );
  const router = useRouter();
  const { todos, saveStatus, retrySave } = useTodoStore(useShallow(state => ({
    todos: state.todos,
    saveStatus: state.saveStatus,
    retrySave: state.retrySave,
  }))
  );

  const theme = usePreferencesStore(
    state => state.theme
  );

  const setTheme = usePreferencesStore(
    state => state.setTheme
  );

  const preferencesStatus = usePreferencesBoot(
    state => state.status
  );

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top', 'left', 'right']}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.heading}>
          Settings
        </Text>

        <Text style={styles.description}>
          Manage your application
        </Text>

        <Text style={styles.sectionTitle}>
          Appearance
        </Text>

        <View style={styles.storageCard}>
          <Text style={styles.settingTitle}>
            App Theme
          </Text>

          <Text style={styles.description}>
            Choose your preferred appearance.
          </Text>

          {preferencesStatus === 'ready' ? (
            <OptionChips<ThemeMode>
              value={theme}
              onChange={setTheme}
              options={[
                { label: 'Light', value: 'light' },
                { label: 'Dark', value: 'dark' },
                { label: 'System', value: 'system' },
              ]}
            />
          ) : preferencesStatus === 'error' ? (
            <>
              <Text style={styles.description}>
                Unable to load appearance preferences.
              </Text>

              <Button
                title="Retry"
                variant="outline"
                onPress={() => {
                  void initializePreferences();
                }}
              />
            </>
          ) : (
            <Text style={styles.description}>
              Loading preferences...
            </Text>
          )}
        </View>

        <Text style={styles.sectionTitle}>
          Storage
        </Text>

        <View style={styles.storageCard}>
          <TodoReady>
            <Text style={styles.settingTitle}>
              Local data
            </Text>

            <Text style={styles.description}>
              {todos.length} tasks in your list
            </Text>

            <TodoSaveStatus
              status={saveStatus}
              onRetry={retrySave}
            />

            <Text style={styles.description}>
              Storage engine: AsyncStorage
            </Text>
          </TodoReady>
        </View>

         <Button
          title="Test Notification"
          icon="notifications-outline"
          onPress={async () => {
            try {
              await scheduleTestNotification();

              Alert.alert(
                'Scheduled',
                'Test notification requested for 5 seconds later.'
              );
            } catch (error) {
              Alert.alert(
                'Notification failed',
                String(error)
              );
            }
          }}
        />

        <Text style={styles.sectionTitle}>
          Application
        </Text>

        <SettingItem
          title="About TaskFlow"
          description="Learn more about the app"
          icon="information-circle-outline"
          onPress={() => router.push('/about')}
        />

       
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (COLORS: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: COLORS.background,
    },

    content: {
      padding: SPACING.xl,
      gap: SPACING.lg,
      width: '100%',
      maxWidth: 600,
      alignSelf: 'center',
    },

    heading: {
      fontSize: 32,
      fontWeight: 'bold',
      color: COLORS.text,
    },

    description: {
      fontSize: 14,
      color: COLORS.textSecondary,
      lineHeight: 22,
    },

    sectionTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: COLORS.text,
      marginTop: SPACING.md,
    },

    storageCard: {
      backgroundColor: COLORS.surface,
      borderRadius: RADIUS.lg,
      padding: SPACING.lg,
      gap: SPACING.md,
    },

    settingItem: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: SPACING.lg,
      borderRadius: RADIUS.lg,
      backgroundColor: COLORS.surface,
      gap: SPACING.md,
    },

    iconWrapper: {
      padding: SPACING.md,
      backgroundColor: COLORS.primaryLight,
      borderRadius: RADIUS.md,
    },

    settingText: {
      flex: 1,
      gap: SPACING.xs,
    },

    settingTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: COLORS.text,
    },

    footer: {
      alignItems: 'center',
      gap: SPACING.xs,
      paddingVertical: SPACING.xxl,
    },
  });
