import AsyncStorage from '@react-native-async-storage/async-storage';
import { emptyReviewState } from './reviewPrompt';
import { AsyncStorageReviewPromptStore, REVIEW_PROMPT_STORAGE_KEY } from './reviewPromptStore';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// T-399: the rating-prompt counters live on the phone, under the `nearby.` prefix erased with the
// account (T-269).
beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('AsyncStorageReviewPromptStore', () => {
  const store = new AsyncStorageReviewPromptStore();

  it('starts empty and round-trips the counters', async () => {
    expect(await store.load()).toEqual(emptyReviewState());
    const s = { firstSeen: '2026-12-01', days: ['2026-12-01'], asked: [] };
    await store.save(s);
    expect(await store.load()).toEqual(s);
    expect(REVIEW_PROMPT_STORAGE_KEY.startsWith('nearby.')).toBe(true);
  });

  it('treats a failed read as a fresh start and a failed write as harmless', async () => {
    jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(new Error('disk'));
    expect(await store.load()).toEqual(emptyReviewState());
    jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(new Error('disk'));
    await expect(store.save(emptyReviewState())).resolves.toBeUndefined();
  });
});
