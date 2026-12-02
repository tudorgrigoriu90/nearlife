import * as InAppUpdates from 'expo-in-app-updates';
import { Platform } from 'react-native';

// "A new version is available" (T-401), from Google Play itself: Play's in-app update service knows
// when a newer build of Nearby is live, so nothing has to be published by us. The update runs as
// Play's full-screen flow (IMMEDIATE), which downloads, installs and restarts only once the user
// has agreed; the flexible flow would restart the app by itself when the download ends.

export interface PlayUpdate {
  available: boolean;
  /** Play's version code of the newer build, when it says. */
  version: string | null;
}

const NONE: PlayUpdate = { available: false, version: null };

export async function checkPlayUpdate(): Promise<PlayUpdate> {
  if (Platform.OS !== 'android') return NONE;
  try {
    const r = await InAppUpdates.checkForUpdate();
    return r.updateAvailable ? { available: true, version: r.storeVersion ?? null } : NONE;
  } catch {
    // Not installed from Play (a dev or sideloaded build), or Play unreachable.
    return NONE;
  }
}

export async function startPlayUpdate(): Promise<boolean> {
  try {
    return await InAppUpdates.startUpdate(true);
  } catch {
    return false;
  }
}

/** Shown until the user waves that version away ("Not now"); a newer version shows again. */
export function shouldShowUpdate(update: PlayUpdate, dismissed: string | null): boolean {
  return update.available && (update.version ?? '') !== dismissed;
}
