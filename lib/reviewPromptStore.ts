import AsyncStorage from '@react-native-async-storage/async-storage';
import { emptyReviewState, parseReviewState, type ReviewState } from './reviewPrompt';

// The rating-prompt counters (T-399) on the phone: one item, erased with the account (the
// `nearby.` prefix, T-269) and listed in the data export. Nothing of it leaves the phone.

export const REVIEW_PROMPT_STORAGE_KEY = 'nearby.reviewPrompt.v1';

export interface ReviewPromptStore {
  load(): Promise<ReviewState>;
  save(state: ReviewState): Promise<void>;
}

export class AsyncStorageReviewPromptStore implements ReviewPromptStore {
  async load(): Promise<ReviewState> {
    try {
      return parseReviewState(await AsyncStorage.getItem(REVIEW_PROMPT_STORAGE_KEY));
    } catch {
      return emptyReviewState();
    }
  }

  async save(state: ReviewState): Promise<void> {
    try {
      await AsyncStorage.setItem(REVIEW_PROMPT_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Best-effort: at worst the user is asked a little later.
    }
  }
}
