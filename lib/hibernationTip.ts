import AsyncStorage from '@react-native-async-storage/async-storage';

// Android pauses apps that go unused for a few months ("Manage app if unused"), and a paused app
// gets no notifications (T-406). A one-time tip asks the user to turn it off. Only the "closed"
// flag is kept: on the phone, erased with the account (the `nearby.` prefix, T-269).

export const HIBERNATION_TIP_KEY = 'nearby.hibernationTipDismissed.v1';

export interface HibernationTipStore {
  /** true once the tip was closed. */
  load(): Promise<boolean>;
  save(): Promise<void>;
}

export class AsyncStorageHibernationTipStore implements HibernationTipStore {
  async load(): Promise<boolean> {
    try {
      return (await AsyncStorage.getItem(HIBERNATION_TIP_KEY)) === '1';
    } catch {
      // Unreadable: stay quiet rather than show the tip on every start.
      return true;
    }
  }

  async save(): Promise<void> {
    try {
      await AsyncStorage.setItem(HIBERNATION_TIP_KEY, '1');
    } catch {
      // Best-effort.
    }
  }
}

/** `dismissed` is null until the stored flag is read. */
export function showHibernationTip(o: { platform: string; notificationsOn: boolean; dismissed: boolean | null }): boolean {
  return o.platform === 'android' && o.notificationsOn && o.dismissed === false;
}
