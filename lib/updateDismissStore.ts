import AsyncStorage from '@react-native-async-storage/async-storage';

// The Play version the user said "Not now" to (T-401): one item on the phone, erased with the
// account (the `nearby.` prefix, T-269) and listed in the data export.

export const UPDATE_DISMISS_STORAGE_KEY = 'nearby.updateDismissed.v1';

export interface UpdateDismissStore {
  load(): Promise<string | null>;
  save(version: string): Promise<void>;
}

export class AsyncStorageUpdateDismissStore implements UpdateDismissStore {
  async load(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(UPDATE_DISMISS_STORAGE_KEY);
    } catch {
      return null;
    }
  }

  async save(version: string): Promise<void> {
    try {
      await AsyncStorage.setItem(UPDATE_DISMISS_STORAGE_KEY, version);
    } catch {
      // Best-effort: the banner may come back on the next start.
    }
  }
}
