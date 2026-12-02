import AsyncStorage from '@react-native-async-storage/async-storage';
import { AsyncStorageUpdateDismissStore, UPDATE_DISMISS_STORAGE_KEY } from './updateDismissStore';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// T-401: the version the user said "Not now" to, on the phone under the `nearby.` prefix.
beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('AsyncStorageUpdateDismissStore', () => {
  const store = new AsyncStorageUpdateDismissStore();

  it('remembers the version waved away', async () => {
    expect(await store.load()).toBeNull();
    await store.save('42');
    expect(await store.load()).toBe('42');
    expect(UPDATE_DISMISS_STORAGE_KEY.startsWith('nearby.')).toBe(true);
  });

  it('shrugs off storage errors', async () => {
    jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(new Error('disk'));
    expect(await store.load()).toBeNull();
    jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(new Error('disk'));
    await expect(store.save('42')).resolves.toBeUndefined();
  });
});
