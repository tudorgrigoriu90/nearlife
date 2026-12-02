import * as StoreReview from 'expo-store-review';
import { Linking } from 'react-native';

// The store's own rating surfaces (T-399). The in-app sheet is Google Play's: it may decide not to
// show, and it never tells us whether the user rated, so the result only says we asked.

export const PLAY_PACKAGE = 'com.nearlife.nearby';

export async function requestInAppReview(): Promise<boolean> {
  try {
    if (!(await StoreReview.isAvailableAsync())) return false;
    await StoreReview.requestReview();
    return true;
  } catch {
    return false;
  }
}

/** Nearby's page in the Play app (where a rating can always be left), else on the web. */
export async function openStoreListing(): Promise<void> {
  try {
    await Linking.openURL(`market://details?id=${PLAY_PACKAGE}`);
  } catch {
    await Linking.openURL(`https://play.google.com/store/apps/details?id=${PLAY_PACKAGE}`).catch(() => undefined);
  }
}
