import {
  isValidDateOnly,
  getLocalDateString,
} from '@/features/todos/utils/todo.utils';

export function isReminderTimestamp(
  value: unknown
): value is string {
  if (typeof value !== 'string') {
    return false;
  }

  const date = new Date(value);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString() === value
  );
}

export function createReminderTimestamp(
  date: string,
  time: string
): string | null {
  if (!isValidDateOnly(date)) {
    return null;
  }

  if (
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)
  ) {
    return null;
  }

  // Interpret the input in the device's local timezone.
  const localDate = new Date(
    `${date}T${time}:00`
  );

  if (Number.isNaN(localDate.getTime())) {
    return null;
  }

  // Reject normalized/nonexistent local times.
  if (
    getLocalDateString(localDate) !== date ||
    getLocalTimeString(localDate) !== time
  ) {
    return null;
  }

  if (localDate.getTime() <= Date.now()) {
    return null;
  }

  return localDate.toISOString();
}

export function getLocalTimeString(
  date = new Date()
): string {
  const hours = String(date.getHours())
    .padStart(2, '0');

  const minutes = String(date.getMinutes())
    .padStart(2, '0');

  return `${hours}:${minutes}`;
}

export function formatReminderTime(
  value: string
): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Invalid reminder';
  }

  return date.toLocaleString();
}