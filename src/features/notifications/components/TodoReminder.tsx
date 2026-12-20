
import { useState } from 'react';

import {
  View,
  Text,
  Alert,
  Linking,
  StyleSheet,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';

import { useAppTheme } from '@/hooks/useAppTheme';

import {
  SPACING,
  RADIUS,
} from '@/constants/theme';

import type {
  Todo,
} from '@/features/todos/types/todo.types';

import {
  useTodoStore,
} from '@/features/todos/stores/todo.store';

import {
  getLocalDateString,
} from '@/features/todos/utils/todo.utils';

import {
  createReminderTimestamp,
  formatReminderTime,
  getLocalTimeString,
} from '../utils/reminder.utils';

import {
  requestReminderPermission,
  supportsNotifications,
} from '../services/notification.service';

import {
  useReminderStore,
  syncReminders,
} from '../stores/reminder.store';

interface TodoReminderProps {
  todo: Todo;
}

export default function TodoReminder({
  todo,
}: TodoReminderProps) {
  const { colors } = useAppTheme();

  const setReminder = useTodoStore(
    state => state.setReminder
  );

  const saveStatus = useTodoStore(
    state => state.saveStatus
  );

  const syncStatus = useReminderStore(
    state => state.status
  );

  const [initialDate] = useState(() =>
    todo.reminderAt
      ? new Date(todo.reminderAt)
      : new Date(Date.now() + 5 * 60 * 1000)
  );

  const [date, setDate] = useState(
    getLocalDateString(initialDate)
  );

  const [time, setTime] = useState(
    getLocalTimeString(initialDate)
  );

  const [error, setError] = useState('');

  const [busy, setBusy] = useState(false);

  const handleSaveReminder = async () => {
    if (busy || todo.completed) return;

    setError('');

    const timestamp =
      createReminderTimestamp(date, time);

    if (!timestamp) {
      setError(
        'Please enter a valid future date and time.'
      );

      return;
    }

    setBusy(true);

    try {
      const permission =
        await requestReminderPermission();

      if (!permission.allowed) {
        setError(
          'Notification permission is required.'
        );

        if (!permission.canAskAgain) {
          Alert.alert(
            'Notifications disabled',
            'Enable notifications in device settings.',
            [
              {
                text: 'Cancel',
                style: 'cancel',
              },
              {
                text: 'Open Settings',
                onPress: () => {
                  void Linking.openSettings()
                    .catch(console.error);
                },
              },
            ]
          );
        }

        return;
      }

      const accepted = setReminder(
        todo.id,
        timestamp
      );

      if (!accepted) {
        setError(
          'Unable to save this reminder.'
        );

        return;
      }

      // Also handles an unchanged reminder
      // after permission has been restored.
      void syncReminders();
    } catch (error) {
      console.error(error);

      setError(
        'Unable to configure notifications.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveReminder = () => {
    if (!setReminder(todo.id, null)) {
      setError(
        'Unable to remove reminder.'
      );
    } else {
      setError('');
    }
  };

  const hasFutureReminder =
    todo.reminderAt !== null &&
    Date.parse(todo.reminderAt) > Date.now();

  const getReminderStatus = () => {
    if (!todo.reminderAt) {
      return 'No reminder configured';
    }

    if (todo.completed) {
      return 'Reminder inactive — task completed';
    }

    if (!hasFutureReminder) {
      return 'Reminder time has passed';
    }

    if (saveStatus === 'saving') {
      return 'Saving reminder preference...';
    }

    if (saveStatus === 'error') {
      return 'Reminder preference was not saved';
    }

    switch (syncStatus) {
      case 'syncing':
        return 'Synchronizing reminder...';

      case 'synced':
        return 'Reminder synchronized';

      case 'blocked':
        return 'Notifications are disabled';

      case 'error':
        return 'Notification synchronization failed';

      case 'unsupported':
        return 'Notifications unavailable';

      default:
        return 'Waiting for synchronization';
    }
  };

  const hasSyncError =
    syncStatus === 'error' ||
    syncStatus === 'blocked';

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
    >
      <View style={styles.header}>
        <Ionicons
          name="notifications-outline"
          size={26}
          color={colors.primary}
        />

        <Text
          style={[
            styles.heading,
            { color: colors.text },
          ]}
        >
          Task Reminder
        </Text>
      </View>

      {todo.reminderAt && (
        <Text
          style={{
            color: colors.text,
            fontSize: 16,
          }}
        >
          {formatReminderTime(
            todo.reminderAt
          )}
        </Text>
      )}

      <Text
        style={{
          color:
            error ||
            hasSyncError ||
            saveStatus === 'error'
              ? colors.danger
              : colors.textSecondary,
          fontSize: 13,
        }}
      >
        {getReminderStatus()}
      </Text>

      {!supportsNotifications ? (
        <Text
          style={{
            color: colors.textSecondary,
          }}
        >
          Use an Android or iOS device
          to schedule reminders.
        </Text>
      ) : !todo.completed ? (
        <>
          <Input
            label="Reminder Date"
            placeholder="YYYY-MM-DD"
            value={date}
            maxLength={10}
            onChangeText={value => {
              setDate(value);
              setError('');
            }}
            editable={!busy}
          />

          <Input
            label="Reminder Time (24-hour)"
            placeholder="09:00"
            value={time}
            maxLength={5}
            onChangeText={value => {
              setTime(value);
              setError('');
            }}
            editable={!busy}
          />

          {error !== '' && (
            <Text
              style={{
                color: colors.danger,
                fontSize: 13,
              }}
            >
              {error}
            </Text>
          )}

          <Button
            title={
              todo.reminderAt
                ? 'Update Reminder'
                : 'Set Reminder'
            }
            icon="alarm-outline"
            loading={busy}
            onPress={handleSaveReminder}
          />
        </>
      ) : null}

      {todo.reminderAt && (
        <Button
          title="Remove Reminder"
          icon="notifications-off-outline"
          variant="outline"
          disabled={busy}
          onPress={handleRemoveReminder}
        />
      )}

      {hasSyncError && (
        <Button
          title="Retry Synchronization"
          variant="outline"
          icon="refresh-outline"
          onPress={() => {
            void syncReminders();
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    gap: SPACING.md,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },

  heading: {
    fontSize: 18,
    fontWeight: '600',
  },
});
