import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import type {
  Todo,
} from '@/features/todos/types/todo.types';

export const REMINDER_CHANNEL_ID = 'task-reminders';
export const REMINDER_PREFIX = 'taskflow-reminder-';

export const supportsNotifications = Platform.OS === 'android' || Platform.OS === 'ios';

export function configureNotificationHandler() {
  if (!supportsNotifications) return;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export async function ensureReminderChannel(): Promise<Notifications.NotificationChannel | null> {
  if (Platform.OS !== 'android') {
    return null;
  }

  try {
    return await Notifications.setNotificationChannelAsync(
      REMINDER_CHANNEL_ID,
      {
        name: 'Task Reminders',
        importance:
          Notifications.AndroidImportance.HIGH,
      }
    );
  } catch (error) {
    console.warn(
      'Failed to configure notification channel; falling back to default channel.',
      error
    );

    try {
      return await Notifications.getNotificationChannelAsync(
        REMINDER_CHANNEL_ID
      );
    } catch {
      return null;
    }
  }
}

export function allowsNotifications(
  permissions:
    Notifications.NotificationPermissionsStatus
): boolean {
  return (
    permissions.granted ||
    permissions.ios?.status ===
    Notifications.IosAuthorizationStatus
      .PROVISIONAL
  );
}

export async function requestReminderPermission() {
  if (!supportsNotifications) {
    return {
      allowed: false,
      canAskAgain: false,
      channelReady: false,
    };
  }

  const channel = await ensureReminderChannel();

  let permissions =
    await Notifications.getPermissionsAsync();

  if (
    !allowsNotifications(permissions) &&
    permissions.canAskAgain
  ) {
    permissions =
      await Notifications.requestPermissionsAsync();
  }

  return {
    allowed: allowsNotifications(permissions),
    canAskAgain: permissions.canAskAgain,
    channelReady: channel !== null,
  };
}

export async function scheduleTestNotification() {
  const permission = await requestReminderPermission();

  if (!permission.allowed) {
    throw new Error(
      'Notification permission is required'
    );
  }

  const notificationId =
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'TaskFlow',
        body: 'Your local notification is working!',
        sound: true,
      },

      trigger: {
        type:
          Notifications.SchedulableTriggerInputTypes
            .TIME_INTERVAL,

        seconds: 5,
        repeats: false,
        ...(Platform.OS === 'android' &&
          permission.channelReady && {
          channelId: REMINDER_CHANNEL_ID,
        }),
      },
    });

  return notificationId;
}



export type ReconciliationResult =
  | 'synced'
  | 'blocked'
  | 'unsupported';

function getReminderIdentifier(
  taskId: string
): string {
  return `${REMINDER_PREFIX}${taskId}`;
}


export async function reconcileReminders(
  todos: Todo[]
): Promise<ReconciliationResult> {
  if (!supportsNotifications) {
    return 'unsupported';
  }

  // Create channel and reuse returned object.
  const channel = await ensureReminderChannel();

  const now = Date.now();

  // 1. Find future reminders.
  const desired = new Map<string, Todo>();

  for (const todo of todos) {
    if (
      !todo.completed &&
      todo.reminderAt &&
      Date.parse(todo.reminderAt) > now
    ) {
      desired.set(
        getReminderIdentifier(todo.id),
        todo
      );
    }
  }

  // 2. Check notification permissions.
  const permissions =
    await Notifications.getPermissionsAsync();

  let allowed = allowsNotifications(
    permissions
  );

  // Reuse the channel instead of reading it again.
  if (
    Platform.OS === 'android' &&
    channel?.importance ===
      Notifications.AndroidImportance.NONE
  ) {
    allowed = false;
  }

  // 3. Get scheduled notifications.
  const scheduled =
    await Notifications
      .getAllScheduledNotificationsAsync();

  const matched = new Set<string>();

  // 4. Cancel outdated reminders.
  for (const request of scheduled) {
    if (
      !request.identifier.startsWith(
        REMINDER_PREFIX
      )
    ) {
      continue;
    }

    const todo = desired.get(
      request.identifier
    );

    const unchanged =
      allowed &&
      todo !== undefined &&
      request.content.data?.taskId === todo.id &&
      request.content.data?.reminderAt ===
        todo.reminderAt &&
      request.content.body === todo.title;

    if (unchanged) {
      matched.add(request.identifier);
      continue;
    }

    await Notifications
      .cancelScheduledNotificationAsync(
        request.identifier
      );
  }

  // 5. Handle denied permissions.
  if (!allowed) {
    return desired.size > 0
      ? 'blocked'
      : 'synced';
  }

  // 6. Schedule missing reminders.
  for (const [identifier, todo] of desired) {
    if (matched.has(identifier)) {
      continue;
    }

    if (!todo.reminderAt) {
      continue;
    }

    const date = new Date(todo.reminderAt);

    if (date.getTime() <= Date.now()) {
      continue;
    }

    await Notifications
      .scheduleNotificationAsync({
        identifier,

        content: {
          title: 'Task Reminder',
          body: todo.title,
          sound: true,

          data: {
            kind: 'taskflow-reminder',
            taskId: todo.id,
            reminderAt: todo.reminderAt,
          },
        },

        trigger: {
          type:
            Notifications
              .SchedulableTriggerInputTypes.DATE,

          date,

          ...(Platform.OS === 'android' &&
            channel !== null && {
              channelId: REMINDER_CHANNEL_ID,
            }),
        },
      });
  }

  return 'synced';
}

