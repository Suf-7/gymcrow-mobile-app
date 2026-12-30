import * as BackgroundTask from 'expo-background-task';
import * as TaskManager from 'expo-task-manager';
import { sendScans } from '@/src/features/check-in/scanQueue';
import { getAccessToken, setAccessToken } from '@/src/services/api/client';
import { readProfile, readToken } from '@/src/services/sessionStore';

const TASK = 'gymflow.send-scans';

// The system runs this when the phone has a network, even if the app is closed.
TaskManager.defineTask(TASK, async () => {
  try {
    const [token, profile] = [getAccessToken() ?? (await readToken()), await readProfile()];
    if (token && profile) {
      setAccessToken(token);
      await sendScans(profile.id);
    }
    return BackgroundTask.BackgroundTaskResult.Success;
  } catch {
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});

/** Only asks the system for time while a scan is waiting. */
export async function setBackgroundSend(needed: boolean): Promise<void> {
  try {
    const registered = await TaskManager.isTaskRegisteredAsync(TASK);
    if (needed && !registered) await BackgroundTask.registerTaskAsync(TASK, { minimumInterval: 15 });
    if (!needed && registered) await BackgroundTask.unregisterTaskAsync(TASK);
  } catch {
    // Not available on this device. Scans still go out when the app is open.
  }
}
