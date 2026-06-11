import { useNotificationStore } from '@/store/notification-store';
import {
  configureNotificationHandler,
  ensureAndroidNotificationChannel,
} from '@/lib/notification-channel';

export { configureNotificationHandler, ensureAndroidNotificationChannel };

/**
 * Call when the user reaches the main app (tabs).
 * Requests permission on first launch, then schedules daily reminders.
 */
export async function bootstrapNotifications(
  options?: { requestIfNeeded?: boolean }
): Promise<void> {
  configureNotificationHandler();
  await ensureAndroidNotificationChannel();

  const store = useNotificationStore.getState();
  await store.checkPermissionStatus();

  const { permissionStatus, permissionGranted, settings } = useNotificationStore.getState();

  if (permissionStatus === 'undetermined' && options?.requestIfNeeded) {
    await store.requestPermissions();
  } else if (permissionGranted && settings.enabled) {
    await store.scheduleAllNotifications();
  }
}
