
import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import {
  useRouter,
  useRootNavigationState,
} from 'expo-router';

import * as Notifications from
  'expo-notifications';

import {
  useTodoStore,
} from '@/features/todos/stores/todo.store';

import {
  syncReminders,
} from '../stores/reminder.store';

import {
  supportsNotifications,
} from '../services/notification.service';

export function useNotificationRuntime() {
  const router = useRouter();

  const navigationState =
    useRootNavigationState();

  const navigationReady =
    Boolean(navigationState?.key);

  const handledResponseRef =
    useRef<string | null>(null);

  // ======================================
  // REMINDER SYNCHRONIZATION
  // ======================================

  useEffect(() => {
    if (!supportsNotifications) return;

    // Run after the latest Todo snapshot
    // has been successfully persisted.
    const unsubscribe =
      useTodoStore.subscribe(
        (state, previousState) => {
          if (
            state.loadStatus === 'ready' &&
            state.saveStatus === 'saved' &&
            (
              previousState.loadStatus !==
                'ready' ||
              previousState.saveStatus !==
                'saved' ||
              state.todos !== previousState.todos
            )
          ) {
            void syncReminders();
          }
        }
      );

    // Also reconcile when returning
    // from OS Settings or background.
    const appStateSubscription =
      AppState.addEventListener(
        'change',
        nextState => {
          if (nextState === 'active') {
            void syncReminders();
          }
        }
      );

    // Handles an already initialized store.
    void syncReminders();

    return () => {
      unsubscribe();

      appStateSubscription.remove();
    };
  }, []);

  // ======================================
  // NOTIFICATION NAVIGATION
  // ======================================

  useEffect(() => {
    if (
      !supportsNotifications ||
      !navigationReady
    ) {
      return;
    }

    const handleResponse = (
      response: Notifications.NotificationResponse
    ) => {
      if (
        response.actionIdentifier !==
        Notifications.DEFAULT_ACTION_IDENTIFIER
      ) {
        return;
      }

      const notification =
        response.notification;

      const data =
        notification.request.content.data;

      if (
        data?.kind !== 'taskflow-reminder' ||
        typeof data.taskId !== 'string' ||
        !data.taskId.trim()
      ) {
        return;
      }

      const responseKey =
        `${notification.request.identifier}:` +
        `${notification.date}`;

      if (
        handledResponseRef.current ===
        responseKey
      ) {
        return;
      }

      handledResponseRef.current =
        responseKey;

      router.push({
        pathname: '/tasks/[id]',

        params: {
          id: data.taskId,
        },
      });

      // Prevent an old response from
      // opening the same screen again.
      Notifications
        .clearLastNotificationResponse();
    };

    const subscription =
      Notifications
        .addNotificationResponseReceivedListener(
          handleResponse
        );

    // Handle a notification that launched
    // the app from a terminated state.
    const lastResponse =
      Notifications.getLastNotificationResponse();

    if (lastResponse) {
      handleResponse(lastResponse);
    }

    return () => {
      subscription.remove();
    };
  }, [navigationReady, router]);
}
