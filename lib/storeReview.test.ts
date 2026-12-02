import * as StoreReview from 'expo-store-review';
import { Linking } from 'react-native';
import appJson from '../app.json';
import { PLAY_PACKAGE, openStoreListing, requestInAppReview } from './storeReview';

const isAvailable = StoreReview.isAvailableAsync as jest.Mock;
const request = StoreReview.requestReview as jest.Mock;

beforeEach(() => {
  jest.clearAllMocks();
  isAvailable.mockResolvedValue(true);
  request.mockResolvedValue(undefined);
});

describe('requestInAppReview', () => {
  it('asks Google Play for its review sheet when the phone has it', async () => {
    expect(await requestInAppReview()).toBe(true);
    expect(request).toHaveBeenCalledTimes(1);
  });

  it('does nothing on a phone without the review sheet', async () => {
    isAvailable.mockResolvedValue(false);
    expect(await requestInAppReview()).toBe(false);
    expect(request).not.toHaveBeenCalled();
  });

  it('never throws', async () => {
    request.mockRejectedValue(new Error('play'));
    expect(await requestInAppReview()).toBe(false);
  });
});

describe('openStoreListing', () => {
  it('opens the Play app on Nearby, else the Play web page', async () => {
    const open = jest.spyOn(Linking, 'openURL').mockRejectedValueOnce(new Error('no Play app'));
    open.mockResolvedValueOnce(true);
    await openStoreListing();
    expect(open).toHaveBeenNthCalledWith(1, `market://details?id=${PLAY_PACKAGE}`);
    expect(open).toHaveBeenNthCalledWith(2, `https://play.google.com/store/apps/details?id=${PLAY_PACKAGE}`);
  });

  it('gives up quietly when nothing can open a link', async () => {
    jest.spyOn(Linking, 'openURL').mockRejectedValue(new Error('none'));
    await expect(openStoreListing()).resolves.toBeUndefined();
  });

  it('names the app published on Play', () => {
    expect(PLAY_PACKAGE).toBe(appJson.expo.android.package);
  });
});
