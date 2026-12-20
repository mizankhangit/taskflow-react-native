
import { create } from 'zustand';

import {
  useTodoStore,
} from '@/features/todos/stores/todo.store';

import {
  reconcileReminders,
} from '../services/notification.service';

type ReminderSyncStatus =
  | 'idle'
  | 'syncing'
  | 'synced'
  | 'blocked'
  | 'error'
  | 'unsupported';

interface ReminderStore {
  status: ReminderSyncStatus;
  error: string | null;
}

export const useReminderStore =
  create<ReminderStore>()(() => ({
    status: 'idle',
    error: null,
  }));

// Serialize native scheduling operations.
let syncQueue: Promise<void> =
  Promise.resolve();

export function syncReminders():
  Promise<void> {
  syncQueue = syncQueue
    .then(async () => {
      const state = useTodoStore.getState();

      // Only synchronize successfully
      // persisted Todo snapshots.
      if (
        state.loadStatus !== 'ready' ||
        state.saveStatus !== 'saved'
      ) {
        return;
      }

      const snapshot = state.todos;

      useReminderStore.setState({
        status: 'syncing',
        error: null,
      });

      try {
        const result =
          await reconcileReminders(snapshot);

        const current =
          useTodoStore.getState();

        // Do not report an old snapshot
        // as the current synchronized state.
        if (
          current.todos !== snapshot ||
          current.saveStatus !== 'saved'
        ) {
          return;
        }

        useReminderStore.setState({
          status: result,
          error: null,
        });
      } catch (error) {
        console.error(
          'Reminder synchronization failed:',
          error
        );

        useReminderStore.setState({
          status: 'error',

          error:
            error instanceof Error
              ? error.message
              : String(error),
        });
      }
    });

  return syncQueue;
}
